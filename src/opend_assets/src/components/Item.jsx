import React, { useState, useEffect } from "react";
import logo from "../../assets/logo.png";
import { Actor, HttpAgent } from "@dfinity/agent";
import { idlFactory } from "../../../declarations/nft";
// import { idlFactory as tokenIdlFactory } from "../../../declarations/token";
import { Principal } from "@dfinity/principal";
import { opend } from "../../../declarations/opend";
import Button from "./Button";

import CURRENT_USER_ID from "../index";

function Item ( props ) {

  const [ name, setName ] = useState( "" );
  const [ owner, setOwner ] = useState( "" );
  const [ image, setImage ] = useState( [] );
  const [ blur, setBlur ] = useState();
  const [ button, setButton ] = useState();
  const [ shouldDisplay, setShouldDisplay ] = useState( true );
  const [ priceInput, setPriceInput ] = useState();
  const [ priceLabel, setPriceLabel ] = useState();
  const [ sellStatus, setSellStatus ] = useState( "" );
  const [ loaderHidden, setLoaderHidden ] = useState( true );

  const { id } = props;
  const localhost = "http://localhost:8000";
  const agent = new HttpAgent( { host: localhost } );
  // TODO: remove next line if not on local environment
  agent.fetchRootKey();
  let nftActor;

  async function loadNFT () {
    nftActor = await Actor.createActor( idlFactory, {
      agent,
      canisterId: id,
    } );

    const name = await nftActor.getName();
    const owner = await nftActor.getOwner();
    const imageData = await nftActor.getAsset();
    const imageContent = new Uint8Array( imageData );
    const image = URL.createObjectURL( new Blob( [ imageContent.buffer ], { type: "image/png" } ) );

    setName( name );
    setOwner( owner.toText() );
    setImage( image );

    if ( props.role == "collection" ) {
      const nftIsListed = await opend.isListed( id );

      if ( nftIsListed ) {
        setOwner( "OpenD" );
        setBlur( { filter: "blur(4px)" } );
        setSellStatus( "Listed" );
      } else {
        setButton( <Button handleClick={ handleSell } label="Sell" /> );
      }
    } else if ( props.role == "discover" ) {
      const originalOwner = await opend.getOriginalOwner( id );
      if ( originalOwner.toText() == CURRENT_USER_ID.toText() ) {
        setButton( <Button handleClick={ handleBuy } label="Buy" /> );
      }

      const price = await opend.getListedNFTPrice( id );
      setPriceLabel( <PriceLabel sellPrice={ price.toString() } /> );
    }
  }


  useEffect( () => {
    loadNFT();
  }, [] );

  let price;
  function handleSell () {
    setPriceInput(
      <input
        placeholder="Price in DANG"
        type="number"
        className="price-input"
        value={ price }
        onChange={ ( e ) => price = e.target.value }
      /> );
    setButton( <Button handleClick={ handleConfirm } label="Confirm" /> );
  }

  async function handleConfirm () {
    setBlur( { filter: "blur(4px)" } );
    setLoaderHidden( false );
    const listingResult = await opend.listItem( id, Number( price ) );
    if ( listingResult == "Success" ) {
      const openDCanisterId = await opend.getOpenDCanisterId();
      const transferResult = await nftActor.transferOwnership( openDCanisterId );
      if ( transferResult == "Success" ) {
        setLoaderHidden( true );
        setButton();
        setPriceInput();
        setOwner( "OpenD" );
        setSellStatus( "Listed" );
      }
    } else {
      console.log( "Listing failed" );
    }
  }

  async function handleBuy () {
    setLoaderHidden( false );
    /*
    const tokenActor = await Actor.createActor( tokenIdlFactory, {
      agent,
      canisterId: Principal.fromText( "rrkah-fqaaa-aaaaa-aaaaq-cai" ),
    } );
    */

    const sellerId = await opend.getOriginalOwner( id );
    const itemPrice = await opend.getListedNFTPrice( id );

    // const result = await tokenActor.transfer( sellerId, itemPrice );
    const result = "Success"; // Bypass token transfer for now
    if ( result == "Success" ) {
      const transferResult = await opend.completePurchase( id, sellerId, CURRENT_USER_ID );
      if ( transferResult == "Success" ) {
        setLoaderHidden( true );
        setShouldDisplay( false );
        setOwner( CURRENT_USER_ID.toText() );
        setSellStatus( "Sold" );
      } else {
        console.log( "Purchase failed" );
      }
    } else {
      console.log( "Transfer failed" );
    }
  }

  return (
    <div style={ { display: shouldDisplay ? "inline" : "none" } } className="disGrid-item">
      <div className="disPaper-root disCard-root makeStyles-root-17 disPaper-elevation1 disPaper-rounded">
        <img
          className="disCardMedia-root makeStyles-image-19 disCardMedia-media disCardMedia-img"
          src={ image }
          alt={ `${ name } NFT` }
          style={ blur }
        />
        <div className="lds-ellipsis" hidden={ loaderHidden }>
          <div></div>
          <div></div>
          <div></div>
          <div></div>
        </div>
        <div className="disCardContent-root">
          { priceLabel }
          <h2 className="disTypography-root makeStyles-bodyText-24 disTypography-h5 disTypography-gutterBottom">
            { name }
            <span className="purple-text">{ sellStatus }</span>
          </h2>
          <p className="disTypography-root makeStyles-bodyText-24 disTypography-body2 disTypography-colorTextSecondary">
            Owner: { owner }
          </p>
          { priceInput }
          { button }
        </div>
      </div>
    </div>
  );
}

export default Item;
