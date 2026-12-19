import React, { useState, useEffect } from "react";
import logo from "../../assets/logo.png";
import { HashRouter, Link, Switch, Route } from "react-router-dom";
import homeImage from "../../assets/home-img.png";
import Minter from "./Minter";
import Gallery from "./Gallery";
import { opend } from "../../../declarations/opend";
import CURRENT_USER_ID from "../index";

function Header () {
  const [ userNFTIds, setUserNFTIds ] = useState( null );
  const [ listedNFTIds, setListedNFTIds ] = useState( null );
  const [ loadError, setLoadError ] = useState( "" );

  async function getNFTs () {
    try {
      const [ ownedIds, listedIds ] = await Promise.all( [
        opend.getOwnedNFTs( CURRENT_USER_ID ),
        opend.getListedNFTs(),
      ] );
      setUserNFTIds( ownedIds );
      setListedNFTIds( listedIds );
      setLoadError( "" );
    } catch ( err ) {
      setUserNFTIds( [] );
      setListedNFTIds( [] );
      setLoadError( "Could not reach the OpenD canister. Start a local dfx replica to load NFTs." );
    }
  }

  useEffect( () => {
    getNFTs();
  }, [] );

  return (
    <HashRouter>
      <div className="app-root-1">
        <header className="Paper-root AppBar-root AppBar-positionStatic AppBar-colorPrimary Paper-elevation4">
          <div className="Toolbar-root Toolbar-regular header-appBar-13 Toolbar-gutters">
            <div className="header-left-4"></div>
            <img className="header-logo-11" src={ logo } alt="OpenD logo" />
            <div className="header-vertical-9"></div>
            <Link to="/">
              <h5 className="Typography-root header-logo-text">OpenD</h5>
            </Link>
            <div className="header-empty-6"></div>
            <div className="header-space-8"></div>
            <button className="ButtonBase-root Button-root Button-text header-navButtons-3">
              <Link to="/discover">
                Discover
              </Link>
            </button>
            <button className="ButtonBase-root Button-root Button-text header-navButtons-3">
              <Link to="/minter">
                Minter
              </Link>
            </button>
            <button className="ButtonBase-root Button-root Button-text header-navButtons-3">
              <Link to="/collection">
                My NFTs
              </Link>
            </button>
          </div>
        </header>
      </div>
      <Switch>
        <Route exact path="/" render={ () => <img className="bottom-space" src={ homeImage } alt="Home page image" /> } />
        <Route path="/discover" render={ () => <Gallery title="Discover" id={ listedNFTIds } role="discover" message={ loadError } /> } />
        <Route path="/minter" component={ Minter } />
        <Route path="/collection" render={ () => <Gallery title="My NFTs" id={ userNFTIds } role="collection" message={ loadError } /> } />
      </Switch>
    </HashRouter>
  );
}

export default Header;
