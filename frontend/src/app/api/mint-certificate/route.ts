import { mintCertificateNFT } from '@/lib/metaplexServer'
import { uploadMetadataToIPFS } from '@/lib/pinata'
import { buildCertificateMetadata } from '@/lib/buildCertificateMetadata'
import { metadata } from 'framer-motion/client'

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
  } = await req.json()

  const metadataUri = await uploadMetadataToIPFS(metadata)

  const result = await mintCertificateNFT(studentWallet, metadataUri, courseTitle)

  return Response.json({
    success: true,
    signature: Buffer.from(result.signature).toString('base64'),
    assetAddress: result.assetAddress.toString(),
  })
}
