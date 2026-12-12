import { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Paper, TextField, Typography } from '@mui/material';
import {
  clearCreateState,
  createWorkshop,
  selectWorkshopsState,
} from '../features/workshops/workshopsSlice';
import { createWorkshopSchema } from '../validation/workshopSchema';

const CreateWorkshopPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { createStatus, createError } = useSelector(selectWorkshopsState);
  const [createdTitle, setCreatedTitle] = useState('');

  // Start clean each time the page opens.
  useEffect(() => {
    dispatch(clearCreateState());
  }, [dispatch]);

  const formik = useFormik({
    initialValues: { title: '', description: '', date: '', totalSeats: '' },
    validationSchema: createWorkshopSchema,
    onSubmit: async (values, { resetForm }) => {
      setCreatedTitle('');

      const result = await dispatch(
        createWorkshop({
          title: values.title.trim(),
          description: values.description.trim(),
          // datetime-local gives local time; the API wants an ISO (UTC) string
          date: new Date(values.date).toISOString(),
          totalSeats: Number(values.totalSeats),
        })
      );

      if (createWorkshop.fulfilled.match(result)) {
        setCreatedTitle(result.payload.title);
        resetForm();
      }
    },
  });

  const isLoading = createStatus === 'loading';

  return (
    <Paper sx={{ p: { xs: 3, sm: 4 }, maxWidth: 560, mx: 'auto' }} elevation={3}>
      <Typography variant="h5" component="h1" gutterBottom>
        Create workshop
      </Typography>

      {createdTitle && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" onClick={() => navigate('/workshops')}>
              View workshops
            </Button>
          }
        >
          Workshop "{createdTitle}" created.
        </Alert>
      )}

      {createError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {createError}
        </Alert>
      )}

      <Box component="form" onSubmit={formik.handleSubmit} noValidate>
        <TextField
          fullWidth
          margin="normal"
          id="title"
          label="Title"
          {...formik.getFieldProps('title')}
          error={formik.touched.title && Boolean(formik.errors.title)}
          helperText={formik.touched.title && formik.errors.title}
        />
        <TextField
          fullWidth
          margin="normal"
          id="description"
          label="Description (optional)"
          multiline
          minRows={3}
          {...formik.getFieldProps('description')}
          error={formik.touched.description && Boolean(formik.errors.description)}
          helperText={formik.touched.description && formik.errors.description}
        />
        <TextField
          fullWidth
          margin="normal"
          id="date"
          label="Date and time"
          type="datetime-local"
          slotProps={{ inputLabel: { shrink: true } }}
          {...formik.getFieldProps('date')}
          error={formik.touched.date && Boolean(formik.errors.date)}
          helperText={formik.touched.date && formik.errors.date}
        />
        <TextField
          fullWidth
          margin="normal"
          id="totalSeats"
          label="Total seats (1 to 500)"
          type="number"
          slotProps={{ htmlInput: { min: 1, max: 500 } }}
          {...formik.getFieldProps('totalSeats')}
          error={formik.touched.totalSeats && Boolean(formik.errors.totalSeats)}
          helperText={formik.touched.totalSeats && formik.errors.totalSeats}
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={isLoading || formik.isSubmitting}
          sx={{ mt: 2 }}
        >
          {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Create workshop'}
        </Button>
      </Box>
    </Paper>
  );
};

export default CreateWorkshopPage;