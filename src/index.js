import express from 'express';
import cors from 'cors';
import listNFTRoutes from './routes/listNFTRoutes.js';
import offerRoutes from './routes/offerRoutes.js';

const app = express();
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // Middleware to parse JSON bodies

const port = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('Hello World!');
});

// Use routes
app.use('/api/listnft', listNFTRoutes);
app.use('/api/offers', offerRoutes);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
}); 