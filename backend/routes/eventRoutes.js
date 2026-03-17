const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const User = require('../models/User');
const Notification = require('../models/Notification');
const auth = require('../middleware/authMiddleware');
const { normalizeSkills, normalizeString } = require('../utils/normalize');

function ensureObjectIdEquals(a, b) {
  return String(a) === String(b);
}

function computeMatchScore({ userSkills, userLocation, requiredSkills, eventLocation }) {
  let score = 0;
  for (const skill of requiredSkills) {
    if (userSkills.includes(skill)) score += 1;
  }
  if (userLocation && eventLocation && eventLocation === userLocation) score += 2;
  return score;
}

// @route   GET api/events/match
// @desc    Get matched events for logged in volunteer
// @access  Private
router.get('/match', auth, async (req, res) => {
  if (req.user.role !== 'volunteer') {
    return res.status(403).json({ msg: 'Not authorized' });
  }

  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    const userSkills = normalizeSkills(user.skills);
    const userLocation = user.location ? normalizeString(user.location) : '';

    const events = await Event.find().populate('organization', 'name orgName');

    const matchedEvents = events
      .map((event) => {
        const requiredSkills = normalizeSkills(event.requiredSkills);
        const eventLocation = event.location ? normalizeString(event.location) : '';

        const score = computeMatchScore({
          userSkills,
          userLocation,
          requiredSkills,
          eventLocation,
        });

        return { event, score };
      })
      .filter((match) => match.score > 0)
      .sort((a, b) => b.score - a.score);

    res.json(matchedEvents);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/events/mine
// @desc    Get events created by logged-in organization
// @access  Private (Org only)
router.get('/mine', auth, async (req, res) => {
  if (req.user.role !== 'organization') {
    return res.status(403).json({ msg: 'Not authorized' });
  }

  try {
    const events = await Event.find({ organization: req.user.id })
      .sort({ date: 1 })
      .populate('participants', 'name email location skills');
    res.json(events);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/events/applied
// @desc    Get events applied by logged-in volunteer
// @access  Private (Volunteer only)
router.get('/applied', auth, async (req, res) => {
  if (req.user.role !== 'volunteer') {
    return res.status(403).json({ msg: 'Not authorized' });
  }

  try {
    const events = await Event.find({ participants: req.user.id })
      .sort({ date: 1 })
      .populate('organization', 'name orgName');
    res.json(events);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/events
// @desc    Create an event
// @access  Private (Org only)
router.post('/', auth, async (req, res) => {
  if (req.user.role !== 'organization') {
    return res.status(403).json({ msg: 'Not authorized' });
  }
  
  try {
    const { title, description, location, date, requiredSkills } = req.body;

    if (!title || !description || !location || !date) {
      return res.status(400).json({ msg: 'Missing required fields' });
    }
    
    const newEvent = new Event({
      title,
      description,
      location,
      date,
      requiredSkills: Array.isArray(requiredSkills) ? requiredSkills : [],
      organization: req.user.id
    });
    
    const event = await newEvent.save();

    // Notify matching volunteers (best-effort)
    try {
      const eventLocation = event.location ? normalizeString(event.location) : '';
      const requiredSkills = normalizeSkills(event.requiredSkills);

      const volunteers = await User.find({ role: 'volunteer' }).select('skills location');
      const notificationsToCreate = volunteers
        .map((vol) => {
          const userSkills = normalizeSkills(vol.skills);
          const userLocation = vol.location ? normalizeString(vol.location) : '';
          const score = computeMatchScore({
            userSkills,
            userLocation,
            requiredSkills,
            eventLocation,
          });

          // For demo completeness: if the volunteer profile has no skills/location set,
          // still notify them about new events.
          const hasProfileSignals = userSkills.length > 0 || Boolean(userLocation);
          if (score <= 0 && hasProfileSignals) return null;

          return {
            user: vol._id,
            type: 'event_posted',
            title: 'New event recommendation',
            message: hasProfileSignals
              ? `New event \"${event.title}\" might match your profile.`
              : `New event posted: \"${event.title}\". Add skills/location for better matches.`,
            data: { eventId: event._id, score },
          };
        })
        .filter(Boolean);

      if (notificationsToCreate.length > 0) {
        const created = await Notification.insertMany(notificationsToCreate);
        const io = req.app.get('io');
        if (io) {
          for (const n of created) {
            io.to(`user:${String(n.user)}`).emit('notification:new', n);
          }
        }
      }
    } catch (err) {
      console.warn('Failed to emit event_posted notifications:', err.message);
    }

    res.json(event);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/events
// @desc    Get all events
// @access  Public or User
router.get('/', async (req, res) => {
  try {
    const events = await Event.find().populate('organization', 'name orgName');
    res.json(events);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/events/:id
// @desc    Get event by id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organization', 'name orgName')
      .populate('participants', 'name email');
    if (!event) return res.status(404).json({ msg: 'Event not found' });
    res.json(event);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/events/:id
// @desc    Update an event (Org only, own events)
// @access  Private
router.put('/:id', auth, async (req, res) => {
  if (req.user.role !== 'organization') {
    return res.status(403).json({ msg: 'Not authorized' });
  }

  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ msg: 'Event not found' });
    if (!ensureObjectIdEquals(event.organization, req.user.id)) {
      return res.status(403).json({ msg: 'Not authorized' });
    }

    const { title, description, location, date, requiredSkills } = req.body;

    if (typeof title === 'string') event.title = title;
    if (typeof description === 'string') event.description = description;
    if (typeof location === 'string') event.location = location;
    if (date) event.date = date;
    if (Array.isArray(requiredSkills)) event.requiredSkills = requiredSkills;

    await event.save();
    res.json(event);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/events/:id
// @desc    Delete an event (Org only, own events)
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  if (req.user.role !== 'organization') {
    return res.status(403).json({ msg: 'Not authorized' });
  }

  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ msg: 'Event not found' });
    if (!ensureObjectIdEquals(event.organization, req.user.id)) {
      return res.status(403).json({ msg: 'Not authorized' });
    }

    await Event.deleteOne({ _id: event._id });
    // Best-effort cleanup: remove from volunteers appliedEvents
    await User.updateMany(
      { appliedEvents: event._id },
      { $pull: { appliedEvents: event._id } }
    );

    res.json({ msg: 'Event deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/events/:id/apply
// @desc    Apply to an event
// @access  Private (Volunteer only)
router.post('/:id/apply', auth, async (req, res) => {
    if (req.user.role !== 'volunteer') {
        return res.status(403).json({ msg: 'Only volunteers can apply' });
    }
    
    try {
        const event = await Event.findById(req.params.id);
        if(!event) return res.status(404).json({ msg: 'Event not found' });
        
        // Check if already applied
        if (event.participants.some((p) => String(p) === String(req.user.id))) {
            return res.status(400).json({ msg: 'Already applied' });
        }
        
        event.participants.push(req.user.id);
        await event.save();
        
        // Add to user profile
        const user = await User.findById(req.user.id);
        if (user) {
          const alreadyInApplied = user.appliedEvents?.some((e) => String(e) === String(event._id));
          if (!alreadyInApplied) {
            user.appliedEvents.push(event._id);
          }
          await user.save();
        }

        // Notify organization (best-effort)
        try {
          const orgId = event.organization;
          const applicantName = user?.name || 'A volunteer';
          const notification = await Notification.create({
            user: orgId,
            type: 'event_applied',
            title: 'New volunteer application',
            message: `${applicantName} applied to "${event.title}".`,
            data: { eventId: event._id, applicantId: req.user.id },
          });

          const io = req.app.get('io');
          if (io) {
            io.to(`user:${String(orgId)}`).emit('notification:new', notification);
          }
        } catch (err) {
          console.warn('Failed to emit event_applied notification:', err.message);
        }
        
        res.json(event);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
