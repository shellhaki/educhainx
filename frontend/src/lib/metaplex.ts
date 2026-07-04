import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { walletAdapterIdentity } from "@metaplex-foundation/umi-signer-wallet-adapters";
import { mplCore } from "@metaplex-foundation/mpl-core";
import { useWallet } from "@solana/wallet-adapter-react";


export function useUmi(){
  const wallet = useWallet();

  const umi = createUmi("https://api.devnet.solana.com")
  .use(mplCore())
  .use(walletAdapterIdentity(wallet));

  return umi;
}