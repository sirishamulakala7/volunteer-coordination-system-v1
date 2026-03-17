const mongoose = require('mongoose');
const { normalizeSkills, normalizeString } = require('../utils/normalize');

const EventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  location: { type: String, required: true },
  date: { type: Date, required: true },
  requiredSkills: [{ type: String }],
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
});

EventSchema.pre('save', function preSave() {
  this.requiredSkills = normalizeSkills(this.requiredSkills);
  if (this.location) this.location = normalizeString(this.location);
});

module.exports = mongoose.model('Event', EventSchema);
