import getPool from '../config/db.js';

// Get all listed NFTs
export const getAllListedNFTs = async (req, res) => {
  let connection;
  try {
    connection = await getPool().getConnection();
    const [rows] = await connection.query('SELECT list_id, nft_lister_address, nft_id, nft_price FROM ListNFT');
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error fetching listed NFTs:', error);
    res.status(500).json({ message: 'Error fetching listed NFTs', error: error.message });
  } finally {
    if (connection) connection.release();
  }
};

// List a new NFT
export const listNewNFT = async (req, res) => {
  const { listerAddress, nftId, price } = req.body;
  if (!listerAddress || nftId === undefined || price === undefined) {
    return res.status(400).json({ message: 'Missing required fields: listerAddress, nftId, price' });
  }

  let connection;
  try {
    connection = await getPool().getConnection();
    const query = 'INSERT INTO ListNFT (nft_lister_address, nft_id, nft_price) VALUES (?, ?, ?)';
    const [result] = await connection.execute(query, [listerAddress, nftId, price]);
    res.status(201).json({ message: 'NFT listed successfully', listId: result.insertId });
  } catch (error) {
    console.error('Error listing new NFT:', error);
    // Check for unique constraint violation (e.g., duplicate nftId)
    if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Conflict: This NFT ID is already listed.', error: error.message });
    }
    res.status(500).json({ message: 'Error listing new NFT', error: error.message });
  } finally {
    if (connection) connection.release();
  }
};

// Update a listed NFT
export const updateListedNFT = async (req, res) => {
  const { nftId, price } = req.body;

  if (price === undefined) {
    return res.status(400).json({ message: 'Missing required field: price' });
  }
  if (isNaN(parseFloat(nftId))) {
    return res.status(400).json({ message: 'Invalid nftId in URL' });
  }

  let connection;
  try {
    connection = await getPool().getConnection();
    const query = 'UPDATE ListNFT SET nft_price = ? WHERE nft_id = ?';
    const [result] = await connection.execute(query, [price, parseFloat(nftId)]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'NFT listing not found or no change in price' });
    }
    res.status(200).json({ message: 'NFT listing updated successfully' });
  } catch (error) {
    console.error('Error updating NFT listing:', error);
    res.status(500).json({ message: 'Error updating NFT listing', error: error.message });
  } finally {
    if (connection) connection.release();
  }
};

// Delete a listed NFT
export const deleteListedNFT = async (req, res) => {
  const { nftId: paramNftId } = req.params; // nftId from URL parameter

  if (isNaN(parseInt(paramNftId))) {
    return res.status(400).json({ message: 'Invalid nftId in URL' });
  }

  let connection;
  try {
    connection = await getPool().getConnection();
    const query = 'DELETE FROM ListNFT WHERE nft_id = ?';
    const [result] = await connection.execute(query, [parseInt(paramNftId)]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'NFT listing not found' });
    }
    res.status(200).json({ message: 'NFT listing deleted successfully' });
  } catch (error) {
    console.error('Error deleting NFT listing:', error);
    res.status(500).json({ message: 'Error deleting NFT listing', error: error.message });
  } finally {
    if (connection) connection.release();
  }
}; 