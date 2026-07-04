import { mintCertificateNFT } from "@/lib/metaplexServer";
import { uploadMetadataToIPFS } from "@/lib/pinata";
import { uploadMetadataToArweave } from "@/lib/uploadMetadataToArweave";
import { buildCertificateMetadata } from "@/lib/buildCertificateMetadata";

export async function POST(req: Request) {
  const {
    studentWallet,
    studentName,
    studentEmail,
    matricNumber,
    courseTitle,
    instructorName,
    instructorDID,
    institution,
    completionDate,
    grade,
    certificateImageTxId,
  } = await req.json();

  const metadata = buildCertificateMetadata({
    studentName,
    studentEmail,
    matricNumber,
    courseTitle,
    instructorName,
    instructorDID,
    institution,
    completionDate,
    grade,
    certificateImageTxId,
  });

  const [arweaveuri, ipfsuri] = await Promise.all([
    uploadMetadataToArweave(metadata),
    uploadMetadataToIPFS(metadata),
  ]);

  const result = await mintCertificateNFT(
    studentWallet,
    arweaveuri,
    courseTitle,
  );

  return Response.json({
    success: true,
    signature: Buffer.from(result.signature).toString("base64"),
    assetAddress: result.assetAddress.toString(),
    metadataUris:{
      primary:arweaveuri,
      backup:ipfsuri
    }
  });
}
