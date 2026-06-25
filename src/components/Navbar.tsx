import { AppBar, Button, Tab, Tabs, Toolbar, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import HBARLogo from "../assets/hbar-logo.svg";
import { useWalletInterface } from '../services/wallets/useWalletInterface';
import { WalletSelectionDialog } from './WalletSelectionDialog';
import { NAV_LINKS } from '../AppRouter';

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const { accountId, walletInterface } = useWalletInterface();
  const location = useLocation();
  const navigate = useNavigate();

  const handleConnect = async () => {
    if (accountId) {
      walletInterface.disconnect();
    } else {
      setOpen(true);
    }
  };

  useEffect(() => {
    if (accountId) {
      setOpen(false);
    }
  }, [accountId])

  // Highlight the tab matching the current route; fall back to false (no tab) if unknown.
  const currentTab = NAV_LINKS.some((link) => link.path === location.pathname)
    ? location.pathname
    : false;

  return (
    <AppBar position='relative'>
      <Toolbar>
        <img src={HBARLogo} alt='An upper case H with a line through the top' className='hbarLogoImg' />
        <Typography variant="h6" color="white" pl={1} pr={3} noWrap>
          Happy Building
        </Typography>
        <Tabs
          value={currentTab}
          onChange={(_event, value) => navigate(value)}
          textColor='inherit'
          indicatorColor='secondary'
          sx={{ flexGrow: 1 }}
        >
          {NAV_LINKS.map((link) => (
            <Tab key={link.path} label={link.label} value={link.path} />
          ))}
        </Tabs>
        <Button
          variant='contained'
          sx={{
            ml: "auto"
          }}
          onClick={handleConnect}
        >
          {accountId ? `Connected: ${accountId}` : 'Connect Wallet'}
        </Button>
      </Toolbar>
      <WalletSelectionDialog open={open} setOpen={setOpen} onClose={() => setOpen(false)} />
    </AppBar>
  )
}
