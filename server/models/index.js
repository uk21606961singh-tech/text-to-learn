import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name });

export const Course = model('Course', new Schema({
  title: { type: String, required: true }, description: String,
  creator: { type: String, required: true, index: true },
  tags: [String], modules: [ref('Module')]
}, { timestamps: true }));

export const Module = model('Module', new Schema({
  title: { type: String, required: true }, course: ref('Course'), lessons: [ref('Lesson')]
}, { timestamps: true }));

export const Lesson = model('Lesson', new Schema({
  title: { type: String, required: true }, module: ref('Module'),
  objectives: [String], keyTopics: [String],
  readings: [{ _id: false, title: String, query: String }],
  content: [Schema.Types.Mixed], isEnriched: { type: Boolean, default: false }
}));
