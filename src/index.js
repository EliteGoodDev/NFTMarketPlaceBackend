import express from 'express';
import cors from 'cors';
import listNFTRoutes from './routes/listNFTRoutes.js';
import offerRoutes from './routes/offerRoutes.js';
import nftListener from './services/nftListener.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // Middleware to parse JSON bodies

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, '../public')));

const port = process.env.PORT || 3001;

// Use routes
app.use('/api/listnft', listNFTRoutes);
app.use('/api/offers', offerRoutes);

// Start NFT listener
nftListener.startListening();

// Serve index.html for all other routes (for SPA)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
}); 