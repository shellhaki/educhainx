import { PinataSDK } from 'pinata'
const pinata = new PinataSDK({
  pinataJwt: process.env.PINATA_JWT!,
  pinataGateway: process.env.NEXT_PUBLIC_PINATA_GATEWAY!,
})

export async function uploadMetadataToIPFS(metadata: object) {
  const blob = new Blob ([JSON.stringify(metadata)],{
    type: "application/json"
  })

  const file = new File([blob], "metadata.json", {
    type: "application/json"
  })

  const upload = await pinata.upload.public.file(file);
  return `ipfs://${upload.cid}`
}
