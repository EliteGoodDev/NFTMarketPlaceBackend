import getPool from '../config/db.js';

// Get offers by NFT ID
export const getOffersByNFTId = async (req, res) => {
  const { nftId: paramNftId } = req.params;

  if (isNaN(parseInt(paramNftId))) {
    return res.status(400).json({ message: 'Invalid nftId in URL' });
  }

  let connection;
  try {
    connection = await getPool().getConnection();
    const query = 'SELECT offer_id, nft_id, nft_offer_address, expirationTime, offer_price FROM nft_offer WHERE nft_id = ?';
    const [rows] = await connection.execute(query, [parseInt(paramNftId)]);
    res.status(200).json(rows);
  } catch (error) {
    console.error(`Error fetching offers for NFT ID ${paramNftId}:`, error);
    res.status(500).json({ message: 'Error fetching offers', error: error.message });
  } finally {
    if (connection) connection.release();
  }
};

// Make a new offer
export const makeOffer = async (req, res) => {
  const { offererAddress, nftId, price, expireTimestamp } = req.body;

  if (!offererAddress || nftId === undefined || price === undefined || expireTimestamp === undefined) {
    return res.status(400).json({ message: 'Missing required fields: offererAddress, nftId, price, expireTimestamp' });
  }

  let connection;
  try {
    connection = await getPool().getConnection();

    // Check: See if an identical offer (same offererAddress, same nftId) already exists
    const [existingOffers] = await connection.execute(
      'SELECT offer_id FROM nft_offer WHERE nft_offer_address = ? AND nft_id = ?',
      [offererAddress, nftId]
    );
    if (existingOffers.length > 0) {
      return res.status(409).json({ message: `Conflict: An offer from address ${offererAddress} for NFT ID ${nftId} already exists.` });
    }

    // If checks pass, insert the new offer
    const query = 'INSERT INTO nft_offer (nft_id, nft_offer_address, expirationTime, offer_price) VALUES (?, ?, ?, ?)';
    const [result] = await connection.execute(query, [nftId, offererAddress, expireTimestamp, price]);
    res.status(201).json({ message: 'Offer made successfully', offerId: result.insertId });
  } catch (error) {
    console.error('Error making offer:', error);
    res.status(500).json({ message: 'Error making offer', error: error.message });
  } finally {
    if (connection) connection.release();
  }
};

// Update an offer
export const updateOffer = async (req, res) => {
  const { offererAddress, nftId, price, expireTimestamp } = req.body;

  // Validate required body parameters for identifying the offer
  if (!offererAddress || nftId === undefined) {
    return res.status(400).json({ message: 'Missing offererAddress or nftId in request body to identify the offer.' });
  }

  // Validate that at least one field is being updated
  if (price === undefined && expireTimestamp === undefined) {
    return res.status(400).json({ message: 'No update fields provided. Expecting price and/or expireTimestamp.' });
  }

  let connection;
  try {
    connection = await getPool().getConnection();
    
    const setClauses = [];
    const querySetParams = []; // Parameters for the SET part

    if (price !== undefined) {
      setClauses.push('offer_price = ?');
      querySetParams.push(price);
    }
    if (expireTimestamp !== undefined) {
      setClauses.push('expirationTime = ?');
      querySetParams.push(expireTimestamp);
    }

    // This check should ideally be caught by the earlier one, but serves as a safeguard.
    if (setClauses.length === 0) {
        // Should not happen if the above validation for price/expireTimestamp is correct
        return res.status(400).json({ message: "No valid fields provided for update." });
    }

    // Parameters for the WHERE part
    const queryWhereParams = [
      offererAddress,   // For nft_offer_address = ?
      nftId             // For nft_id = ?
    ];

    // Combine SET parameters and WHERE parameters
    const queryParams = [...querySetParams, ...queryWhereParams];

    const query = `UPDATE nft_offer 
                   SET ${setClauses.join(', ')} 
                   WHERE nft_offer_address = ? AND nft_id = ?`;
    
    const [result] = await connection.execute(query, queryParams);

    if (result.affectedRows === 0) {
      // This means no offer was found matching the offererAddress and nftId,
      // or the values for price/expireTimestamp were already the same.
      return res.status(404).json({ message: 'Offer not found for the given offererAddress and nftId, or no change in values.' });
    }
    res.status(200).json({ message: 'Offer updated successfully.' });
  } catch (error) {
    console.error('Error updating offer:', error);
    res.status(500).json({ message: 'Error updating offer.', error: error.message });
  } finally {
    if (connection) connection.release();
  }
};

// Delete an offer
export const deleteOffer = async (req, res) => {
  const { offererAddress, nftId } = req.body;

  // Validate required body parameters for identifying the offer
  if (!offererAddress || nftId === undefined) {
    return res.status(400).json({ message: 'Missing offererAddress or nftId in request body to identify the offer to delete.' });
  }
  
  // Validate nftId type if it's expected to be an integer
  if (typeof nftId !== 'number' && isNaN(parseInt(nftId))) {
     return res.status(400).json({ message: 'Invalid nftId format. It should be an integer.' });
  }
  const numericNftId = (typeof nftId === 'number') ? nftId : parseInt(nftId);


  let connection;
  try {
    connection = await getPool().getConnection();

    const query = 'DELETE FROM nft_offer WHERE nft_offer_address = ? AND nft_id = ?';
    const [result] = await connection.execute(query, [offererAddress, numericNftId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Offer not found for the given offererAddress and nftId.' });
    }

    res.status(200).json({ message: 'Offer deleted successfully.' });
  } catch (error) {
    console.error('Error deleting offer:', error);
    res.status(500).json({ message: 'Error deleting offer.', error: error.message });
  } finally {
    if (connection) connection.release();
  }
}; 