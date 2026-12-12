const getErrorMessage = (error) => {
  // The server replied with an error: { message: "..." }
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  // The request was sent but nothing came back (server down, CORS, network).
  if (error.request) {
    return 'Cannot reach the server. Check that the backend is running.';
  }
  return error.message || 'Something went wrong';
};

export default getErrorMessage;