const Joi = require('joi');

const createWorkshopSchema = Joi.object({
  title: Joi.string().trim().max(150).required(),
  description: Joi.string().trim().allow('').max(2000).default(''),
  date: Joi.date().iso().greater('now').required(),
  totalSeats: Joi.number().integer().min(1).max(500).required(),
});

const listWorkshopsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
});

const idParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

module.exports = { createWorkshopSchema, listWorkshopsQuerySchema, idParamSchema };