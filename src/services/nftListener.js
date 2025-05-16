import { WebSocketProvider, Contract } from 'ethers';
import dotenv from 'dotenv';

dotenv.config();

class NFTListener {
  constructor() {
    this.provider = new WebSocketProvider(process.env.WS_PROVIDER);
    this.nftContractAddress = process.env.NFT_CONTRACT_ADDRESS;
    this.abi = [
      'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)'
    ];
    this.nftContract = new Contract(this.nftContractAddress, this.abi, this.provider);
  }

  startListening() {
    this.nftContract.on('Transfer', (from, to, tokenId, event) => {
      console.log(`NFT Transfer detected:
        From: ${from}
        To: ${to}
        Token ID: ${tokenId.toString()}
      `);
    });

    console.log('NFT Listener started successfully');
  }

  stopListening() {
    this.nftContract.removeAllListeners();
    console.log('NFT Listener stopped');
  }
}

export default new NFTListener(); 