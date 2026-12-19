import React, { useState, useEffect, useRef } from "react";
import { Actor, HttpAgent } from "@dfinity/agent";
import { idlFactory } from "../../../declarations/nft";
import { Principal } from "@dfinity/principal";
import { opend } from "../../../declarations/opend";
import Button from "./Button";
import PriceLabel from "./PriceLabel";

import CURRENT_USER_ID from "../index";

function Item ( props ) {
  const [ name, setName ] = useState( "" );
  const [ owner, setOwner ] = useState( "" );
  const [ image, setImage ] = useState( "" );
  const [ blur, setBlur ] = useState();
  const [ button, setButton ] = useState();
  const [ shouldDisplay, setShouldDisplay ] = useState( true );
  const [ priceInput, setPriceInput ] = useState();
  const [ priceLabel, setPriceLabel ] = useState();
  const [ sellStatus, setSellStatus ] = useState( "" );
  const [ loaderHidden, setLoaderHidden ] = useState( true );
  const [ errorMessage, setErrorMessage ] = useState( "" );

  const { id } = props;
  const nftPrincipal = typeof id === "string" ? Principal.fromText( id ) : id;
  const nftActorRef = useRef( null );
  const priceRef = useRef( "" );
  const objectUrlRef = useRef( "" );

  async function loadNFT () {
    const agent = new HttpAgent( { host: "http://localhost:8000" } );
    if ( process.env.NODE_ENV !== "production" ) {
      await agent.fetchRootKey();
    }

    const nftActor = Actor.createActor( idlFactory, {
      agent,
      canisterId: nftPrincipal,
    } );
    nftActorRef.current = nftActor;

    const [ nftName, nftOwner, imageData ] = await Promise.all( [
      nftActor.getName(),
      nftActor.getOwner(),
      nftActor.getAsset(),
    ] );

    const imageContent = new Uint8Array( imageData );
    const imageUrl = URL.createObjectURL( new Blob( [ imageContent.buffer ], { type: "image/png" } ) );
    objectUrlRef.current = imageUrl;

    setName( nftName );
    setOwner( nftOwner.toText() );
    setImage( imageUrl );

    if ( props.role === "collection" ) {
      const nftIsListed = await opend.isListed( nftPrincipal );

      if ( nftIsListed ) {
        setOwner( "OpenD" );
        setBlur( { filter: "blur(4px)" } );
        setSellStatus( "Listed" );
      } else {
        setButton( <Button handleClick={ handleSell } label="Sell" /> );
      }
    } else if ( props.role === "discover" ) {
      const [ originalOwner, listedPrice ] = await Promise.all( [
        opend.getOriginalOwner( nftPrincipal ),
        opend.getListedNFTPrice( nftPrincipal ),
      ] );
      if ( originalOwner.toText() !== CURRENT_USER_ID.toText() ) {
        setButton( <Button handleClick={ handleBuy } label="Buy" /> );
      }

      setPriceLabel( <PriceLabel sellPrice={ listedPrice.toString() } /> );
    }
  }

  useEffect( () => {
    loadNFT().catch( () => {
      setErrorMessage( "Could not load NFT details." );
    } );
    return () => {
      if ( objectUrlRef.current ) {
        URL.revokeObjectURL( objectUrlRef.current );
      }
    };
  }, [] );

  function handleSell () {
    priceRef.current = "";
    setErrorMessage( "" );
    setPriceInput(
      <input
        placeholder="Price in DANG"
        type="number"
        min="1"
        step="1"
        className="price-input"
        onChange={ ( e ) => { priceRef.current = e.target.value; } }
      />
    );
    setButton( <Button handleClick={ handleConfirm } label="Confirm" /> );
  }

  async function handleConfirm () {
    const parsedPrice = Number( priceRef.current );
    if ( !/^\d+$/.test( priceRef.current.trim() ) || !Number.isSafeInteger( parsedPrice ) || parsedPrice <= 0 ) {
      setErrorMessage( "Enter a positive whole-number price." );
      return;
    }

    setErrorMessage( "" );
    setBlur( { filter: "blur(4px)" } );
    setLoaderHidden( false );
    try {
      const listingResult = await opend.listItem( nftPrincipal, parsedPrice );
      if ( listingResult === "Success" ) {
        const openDCanisterId = await opend.getOpenDCanisterId();
        const transferResult = await nftActorRef.current.transferOwnership( openDCanisterId );
        if ( transferResult === "Success" ) {
          setButton();
          setPriceInput();
          setOwner( "OpenD" );
          setSellStatus( "Listed" );
        } else {
          setBlur();
          setErrorMessage( transferResult );
        }
      } else {
        setBlur();
        setErrorMessage( listingResult );
      }
    } catch ( err ) {
      setBlur();
      setErrorMessage( "Listing failed." );
    } finally {
      setLoaderHidden( true );
    }
  }

  async function handleBuy () {
    setErrorMessage( "" );
    setLoaderHidden( false );
    try {
      const sellerId = await opend.getOriginalOwner( nftPrincipal );
      // Token payment transfer is bypassed in this repo (no token canister wired).
      const transferResult = await opend.completePurchase( nftPrincipal, sellerId, CURRENT_USER_ID );
      if ( transferResult === "Success" ) {
        setShouldDisplay( false );
        setOwner( CURRENT_USER_ID.toText() );
        setSellStatus( "Sold" );
      } else {
        setErrorMessage( transferResult );
      }
    } catch ( err ) {
      setErrorMessage( "Purchase failed." );
    } finally {
      setLoaderHidden( true );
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
          { errorMessage ? <p>{ errorMessage }</p> : null }
          { priceInput }
          { button }
        </div>
      </div>
    </div>
  );
}

export default Item;
