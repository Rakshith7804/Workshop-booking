import * as Yup from 'yup';

export const createWorkshopSchema = Yup.object({
  title: Yup.string()
    .trim()
    .max(150, 'Title must be at most 150 characters')
    .required('Title is required'),

  description: Yup.string().trim().max(2000, 'Description must be at most 2000 characters'),

  date: Yup.string()
    .required('Date is required')
    .test('is-future', 'Date must be in the future', (value) => {
      if (!value) return false;
      const time = new Date(value).getTime();
      return !Number.isNaN(time) && time > Date.now();
    }),

  totalSeats: Yup.number()
    .transform((value, originalValue) => (originalValue === '' ? undefined : value))
    .typeError('Seats must be a number')
    .required('Seats is required')
    .integer('Seats must be a whole number')
    .min(1, 'At least 1 seat')
    .max(500, 'At most 500 seats'),
});