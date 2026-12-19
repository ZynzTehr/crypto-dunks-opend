import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { opend } from "../../../declarations/opend";
import Item from "./Item";

function Minter () {
  const { register, handleSubmit } = useForm();
  const [ nftPrincipal, setNftPrincipal ] = useState( "" );
  const [ loaderHidden, setLoaderHidden ] = useState( true );
  const [ errorMessage, setErrorMessage ] = useState( "" );

  async function onSubmit ( data ) {
    const image = data.image && data.image[ 0 ];
    if ( !image || !data.name || !data.name.trim() ) {
      setErrorMessage( "Upload an image and enter a collection name." );
      return;
    }

    setErrorMessage( "" );
    setLoaderHidden( false );
    try {
      const imageBytes = [ ...new Uint8Array( await image.arrayBuffer() ) ];
      const newNftId = await opend.mintNFT( imageBytes, data.name.trim() );
      setNftPrincipal( newNftId );
    } catch ( err ) {
      setErrorMessage( "Mint failed. Start a local dfx replica to mint NFTs." );
    } finally {
      setLoaderHidden( true );
    }
  }

  if ( nftPrincipal === "" ) {
    return (
      <div className="minter-container">
        <div hidden={ loaderHidden } className="lds-ellipsis">
          <div></div>
          <div></div>
          <div></div>
          <div></div>
        </div>
        <h3 className="makeStyles-title-99 Typography-h3 form-Typography-gutterBottom">
          Create NFT
        </h3>
        <h6 className="form-Typography-root makeStyles-subhead-102 form-Typography-subtitle1 form-Typography-gutterBottom">
          Upload Image
        </h6>
        <form className="makeStyles-form-109" noValidate autoComplete="off">
          <div className="upload-container">
            <input
              className="upload"
              type="file"
              accept="image/x-png,image/jpeg,image/gif,image/svg+xml,image/webp"
              { ...register( "image", { required: true } ) }
            />
          </div>
          <h6 className="form-Typography-root makeStyles-subhead-102 form-Typography-subtitle1 form-Typography-gutterBottom">
            Collection Name
          </h6>
          <div className="form-FormControl-root form-TextField-root form-FormControl-marginNormal form-FormControl-fullWidth">
            <div className="form-InputBase-root form-OutlinedInput-root form-InputBase-fullWidth form-InputBase-formControl">
              <input
                placeholder="e.g. CryptoDunks"
                type="text"
                className="form-InputBase-input form-OutlinedInput-input"
                { ...register( "name", { required: true } ) }
              />
              <fieldset className="PrivateNotchedOutline-root-60 form-OutlinedInput-notchedOutline"></fieldset>
            </div>
          </div>
          { errorMessage ? <p>{ errorMessage }</p> : null }
          <div className="form-ButtonBase-root form-Chip-root makeStyles-chipBlue-108 form-Chip-clickable">
            <span onClick={ handleSubmit( onSubmit ) } className="form-Chip-label">Mint NFT</span>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="minter-container">
      <h3 className="makeStyles-title-99 Typography-h3 form-Typography-gutterBottom">
        Minted!
      </h3>
      <div className="horizontal-center">
        <Item id={ nftPrincipal } />
      </div>
    </div>
  );
}

export default Minter;
