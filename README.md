# CryptoDunks / OpenD NFT Marketplace

Motoko NFT marketplace canisters (`OpenD` and dynamically spawned `NFT` actor
class) with a React + Webpack frontend built on the Internet Computer (DFINITY
`dfx 0.9.3`), including the sample CryptoDunks sprites in
`src/opend_assets/assets/cryptodunks/`.

## Live Preview

Static frontend preview (GitHub Pages):
[CryptoDunks / OpenD](https://zynztehr.github.io/crypto-dunks-opend/)

GitHub Pages serves the built UI only; there is no live Motoko canister behind
it, so `Discover`, `My NFTs`, and `Minter` show offline messages instead of
on-chain NFTs.

![CryptoDunks / OpenD preview](screenshot.png)

## Local Setup

1. Install Node.js and `dfx` (`0.9.3` matches `dfx.json`).
2. Copy `.env.example` to `.env` if you want to store a principal ID locally
   (`.env` is gitignored):

   ```sh
   cp .env.example .env
   ```

3. Install dependencies:

   ```sh
   npm ci
   ```

4. Build the frontend:

   ```sh
   npm run build
   ```

   When `.dfx/` exists, `prebuild` syncs Candid declarations from `.dfx/` into
   `src/declarations/`. On a fresh clone without `.dfx/`, it keeps the
   checked-in `src/declarations/`.

5. Run locally with a replica (requires `dfx`):

   ```sh
   dfx start --background --clean
   dfx deploy
   npm start
   ```

   Then open `http://localhost:8080/`.

6. Mint sample NFTs through the `Minter` tab using the included sprites under
   `src/opend_assets/assets/cryptodunks/` (`cryptodunk1.png`–`cryptodunk6.png`).

## Known Limitations

- **No token transfer wired**: `handleBuy` in `Item.jsx` skips the `DANG` token
  transfer and calls `completePurchase` directly.
- **No Internet Identity**: `CURRENT_USER_ID` is hardcoded to the anonymous
  principal (`2vxsx-fae`).
- **Non-stable canister maps**: `mapOfNFTs`, `mapOfOwners`, and `mapOfListings`
  in `src/opend/main.mo` are not saved across canister upgrades.
- **Case-sensitive import on Linux**: `src/opend/main.mo` imports `"../nft/nft"`
  while the directory is `src/NFT/nft.mo` (works on macOS APFS, fails on Linux).
- **CI scope**: GitHub Actions runs frontend webpack builds only (`dfx`/`moc`
  are not installed in CI).
- **Mainnet deploys cost cycles**: do not run `dfx deploy --network ic` unless
  you intentionally want to spend cycles.

## License

Copyright 2022 London App Brewery LTD (www.appbrewery.com). Based on the
Apache License, Version 2.0 tutorial project:
[Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0).
