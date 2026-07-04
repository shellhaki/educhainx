import { createUmi } from '@metaplex-foundation/umi-bundle-defaults'
import { mplCore } from '@metaplex-foundation/mpl-core'
import {  generateSigner, keypairIdentity } from '@metaplex-foundation/umi'

export function getServerUmi() {
  const umi = createUmi('https://api.devnet.solana.com').use(mplCore())
  const keypair = umi.eddsa.createKeypairFromSecretKey(
    new Uint8Array(JSON.parse(process.env.MINT_AUTHORITY_SECRET_KEY!)),
  )
  umi.use(keypairIdentity(keypair))
  return umi
}
export async function mintCertificateNFT(
  studentWalletAddress: string,
  metadataUri: string,
  courseName: string,
) {
  const umi = getServerUmi()
  const { create } = await import('@metaplex-foundation/mpl-core')
  const { publicKey } = await import('@metaplex-foundation/umi')
  const assetSigner = generateSigner(umi)

  const tx = await create(umi, {
    asset: assetSigner,
    name: `Educhain-${courseName}`,
    uri: metadataUri,
    owner: publicKey(studentWalletAddress),
  }).sendAndConfirm(umi)

  return {
    signature: tx.signature,
    assetAddress: assetSigner.publicKey,
  }
}
