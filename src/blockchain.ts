import CryptoJS from 'crypto-js';

export class Block {
  public index: number;
  public timestamp: string;
  public data: any;
  public previousHash: string;
  public hash: string;
  public nonce: number;

  constructor(index: number, timestamp: string, data: any, previousHash: string = '') {
    this.index = index;
    this.timestamp = timestamp;
    this.data = data;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash(): string {
    return CryptoJS.SHA256(
      this.index +
      this.previousHash +
      this.timestamp +
      JSON.stringify(this.data) +
      this.nonce
    ).toString();
  }

  mineBlock(difficulty: number): Promise<void> {
    return new Promise((resolve) => {
      const target = Array(difficulty + 1).join("0");
      const mine = () => {
        if (this.hash.substring(0, difficulty) !== target) {
          this.nonce++;
          this.hash = this.calculateHash();
          // Use setTimeout to avoid blocking the main thread entirely
          setTimeout(mine, 0);
        } else {
          resolve();
        }
      };
      mine();
    });
  }
}

export class Blockchain {
  public chain: Block[];
  public difficulty: number;
  public miningReward: number;

  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = 2;
    this.miningReward = 100;
  }

  createGenesisBlock(): Block {
    return new Block(0, new Date().toISOString(), "Genesis Block", "0");
  }

  getLatestBlock(): Block {
    return this.chain[this.chain.length - 1];
  }

  async addBlock(newBlock: Block): Promise<void> {
    newBlock.previousHash = this.getLatestBlock().hash;
    await newBlock.mineBlock(this.difficulty);
    this.chain.push(newBlock);
  }

  isChainValid(): boolean {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (currentBlock.hash !== currentBlock.calculateHash()) {
        return false;
      }

      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }
    return true;
  }
}
