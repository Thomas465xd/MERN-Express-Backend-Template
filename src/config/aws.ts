import { S3Client, ListBucketsCommand } from "@aws-sdk/client-s3";
import colors from "colors";

export const s3 = new S3Client({
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_ID,
        secretAccessKey: process.env.AWS_ACCESS_SECRET,
    },
    region: "us-east-1",
});

export async function testS3Connection() {
    try {
        const command = new  ListBucketsCommand({});
        const { Buckets }  = await s3.send(command); 

        console.log(colors.yellow.bold(`S3 Instance Connected Successfully! Buckets: ${JSON.stringify(Buckets[0].Name)}`));
    } catch (error) {
        console.log(colors.red.bold(`Error connecting to AWS S3: ${error}`)); 
    }
}
