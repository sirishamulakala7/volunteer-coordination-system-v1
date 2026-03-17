const mongoose = require('mongoose');
const { normalizeSkills, normalizeString } = require('../utils/normalize');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['volunteer', 'organization'], required: true },
  // specific to volunteer
  skills: [{ type: String }],
  location: { type: String },
  availability: { type: String },
  appliedEvents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }],
  // specific to organization
  orgName: { type: String },
});

UserSchema.pre('save', function preSave() {
  if (this.role === 'volunteer') {
    this.skills = normalizeSkills(this.skills);
    if (this.location) this.location = normalizeString(this.location);
  }
});

module.exports = mongoose.model('User', UserSchema);
