import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  department: { type: String, required: true, trim: true, maxlength: 100 },
  enrollmentNumber: { type: String, trim: true, uppercase: true, maxlength: 40 },
}, { timestamps: true });
schema.index({ enrollmentNumber: 1 }, { unique: true, partialFilterExpression: { enrollmentNumber: { $type: 'string' } } });
schema.pre('save', async function () {
  if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 12);
});
schema.methods.checkPassword = function (password) { return bcrypt.compare(password, this.password); };
schema.methods.publicProfile = function () {
  return { id: this._id, name: this.name, email: this.email, role: this.role, department: this.department, enrollmentNumber: this.enrollmentNumber, createdAt: this.createdAt };
};
export default mongoose.model('User', schema);