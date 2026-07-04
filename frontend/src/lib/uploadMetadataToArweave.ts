import { Uploader } from "@irys/upload";
import { Solana } from "@irys/upload-solana";

const getIrysUploader = async () => {
  return await Uploader(Solana).withWallet(process.env.IRYS_PRIVATE_KEY);
};

export async function uploadMetadataToArweave(
  metadata: object,
): Promise<string> {
  const irys = await getIrysUploader();

  const reciept = await irys.upload(JSON.stringify(metadata), {
    tags: [{ name: "Content-Type", value: "application/json" }],
  });

  return `https://gateway.irys.xyz/${reciept.id}`;
}
