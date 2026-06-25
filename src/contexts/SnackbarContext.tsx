import { Alert, Link, Snackbar } from "@mui/material";
import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";
import { hashscanTransactionUrl } from "../services/wallets/utils";

export type SnackbarSeverity = "success" | "error" | "info" | "warning";

interface SnackbarContextType {
  // txId, when provided, renders a "View on HashScan" link in the snackbar
  openSnackbar: (message: string, severity?: SnackbarSeverity, txId?: string) => void;
}

const SnackbarContext = createContext<SnackbarContextType>({
  openSnackbar: () => { },
});

export const useSnackbar = () => useContext(SnackbarContext);

export const SnackbarProvider = ({ children }: { children: ReactNode }) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [severity, setSeverity] = useState<SnackbarSeverity>("info");
  const [txId, setTxId] = useState<string | undefined>(undefined);

  const openSnackbar = useCallback((msg: string, sev: SnackbarSeverity = "info", id?: string) => {
    setMessage(msg);
    setSeverity(sev);
    setTxId(id);
    setOpen(true);
  }, []);

  const handleClose = useCallback((_event?: unknown, reason?: string) => {
    if (reason === "clickaway") {
      return;
    }
    setOpen(false);
  }, []);

  const value = useMemo(() => ({ openSnackbar }), [openSnackbar]);

  return (
    <SnackbarContext.Provider value={value}>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={8000}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert onClose={handleClose} severity={severity} variant="filled" sx={{ width: "100%" }}>
          {message}
          {txId && (
            <>
              {" "}
              <Link
                href={hashscanTransactionUrl(txId)}
                target="_blank"
                rel="noopener noreferrer"
                color="inherit"
                sx={{ fontWeight: 700, textDecorationColor: "inherit" }}
              >
                View on HashScan
              </Link>
            </>
          )}
        </Alert>
      </Snackbar>
    </SnackbarContext.Provider>
  );
};
