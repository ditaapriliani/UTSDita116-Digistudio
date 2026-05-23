import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import * as fs from 'fs';

const endpoint = 'https://play.min.io';
const s3Client = new S3Client({
  endpoint: endpoint,
  region: 'us-east-1',
  credentials: {
    accessKeyId: 'Q3AM3UQ867SPQQA43P2F',
    secretAccessKey: 'zuf+tfteSlswRu7BJ86wekitnifILbZam1KYY3TG',
  },
  forcePathStyle: true,
});

async function test() {
  try {
    console.log('Testing upload to play.min.io...');
    const command = new PutObjectCommand({
      Bucket: 'uploads',
      Key: 'test-from-node.txt',
      Body: 'Hello world!',
      ContentType: 'text/plain',
    });
    
    await s3Client.send(command);
    console.log('Upload successful!');
  } catch (error) {
    console.error('Error:', error);
  }
}

test();
