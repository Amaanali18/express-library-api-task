// PROVIDED: you do not need to change this file.
const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, (err) => {
  if (err) {
    console.error('Could not start the server:', err.message);
    process.exit(1);
  }
  console.log(`Server running at http://localhost:${PORT}`);
});
