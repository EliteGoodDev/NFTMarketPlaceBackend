CREATE DATABASE IF NOT EXISTS marketplace_db;
USE marketplace_db;

CREATE TABLE ListNFT (
    list_id INT AUTO_INCREMENT PRIMARY KEY,
    nft_lister_address VARCHAR(255) NOT NULL,
    nft_id INT NOT NULL UNIQUE,
    nft_price DECIMAL(18, 2) NOT NULL
);

CREATE TABLE nft_offer (
    offer_id INT AUTO_INCREMENT PRIMARY KEY,
    nft_offer_address VARCHAR(255) NOT NULL,
    nft_id INT NOT NULL,
    expirationTime INT UNSIGNED NOT NULL,
    offer_price DECIMAL(18, 2) NOT NULL,
    FOREIGN KEY (nft_id) REFERENCES ListNFT(nft_id)
); 