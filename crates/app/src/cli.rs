//! Command line options and startup.

use std::{io, net::Ipv4Addr, path::PathBuf};

use clap::Parser;
use directories::ProjectDirs;
use niteni_store::Vault;
use tokio::{net::TcpListener, signal};
use tracing_subscriber::EnvFilter;

use crate::{AppState, router};

/// A private workspace for security assessments, reporting and learning.
#[derive(Debug, Parser)]
#[command(name = "niteni", version, about)]
pub struct Cli {
    /// Port to use. 6483 spells NITE on a phone keypad.
    #[arg(long, env = "NITENI_PORT", default_value_t = 6483)]
    port: u16,

    /// Folder for the encrypted database.
    #[arg(long, env = "NITENI_DATA_DIR", value_name = "FOLDER")]
    data_dir: Option<PathBuf>,

    /// Don't open the browser.
    #[arg(long)]
    no_open: bool,
}

/// Why Niteni could not start.
#[derive(Debug, thiserror::Error)]
pub enum StartError {
    #[error("port {0} is in use. Niteni may already be running. To use another port, add --port")]
    PortInUse(u16),
    #[error("no folder for your data was found. Choose one with --data-dir")]
    NoDataDir,
    #[error(transparent)]
    Io(#[from] io::Error),
}

/// Runs Niteni until someone stops it.
#[expect(clippy::print_stdout, reason = "the address must be visible")]
pub async fn run(cli: Cli) -> Result<(), StartError> {
    tracing_subscriber::fmt()
        .with_env_filter(
            EnvFilter::try_from_env("NITENI_LOG").unwrap_or_else(|_| EnvFilter::new("warn")),
        )
        .with_writer(io::stderr)
        .init();

    let data_dir = match cli.data_dir {
        Some(dir) => dir,
        None => ProjectDirs::from("", "", "niteni")
            .ok_or(StartError::NoDataDir)?
            // Not the roaming folder, which some companies copy to a server.
            .data_local_dir()
            .to_owned(),
    };

    // Never listen on anything but this computer.
    let listener = TcpListener::bind((Ipv4Addr::LOCALHOST, cli.port))
        .await
        .map_err(|error| match error.kind() {
            io::ErrorKind::AddrInUse => StartError::PortInUse(cli.port),
            _ => StartError::Io(error),
        })?;
    let port = listener.local_addr()?.port();

    let state = AppState::new(Vault::in_dir(&data_dir), port);
    let address = format!("http://127.0.0.1:{port}");
    println!("Niteni is running at {address}");
    println!("Press Ctrl+C to stop.");
    if !cli.no_open && open::that_detached(&address).is_err() {
        println!("Open that address in your browser.");
    }

    axum::serve(listener, router(state.clone()))
        .with_graceful_shutdown(stop_signal())
        .await?;
    state.lock().await;
    Ok(())
}

async fn stop_signal() {
    let ctrl_c = async {
        if signal::ctrl_c().await.is_err() {
            std::future::pending::<()>().await;
        }
    };

    #[cfg(unix)]
    let terminate = async {
        match signal::unix::signal(signal::unix::SignalKind::terminate()) {
            Ok(mut signal) => {
                signal.recv().await;
            }
            Err(_) => std::future::pending::<()>().await,
        }
    };
    #[cfg(not(unix))]
    let terminate = std::future::pending::<()>();

    tokio::select! {
        () = ctrl_c => {}
        () = terminate => {}
    }
}

#[cfg(test)]
mod tests {
    use clap::CommandFactory;

    use super::*;

    #[test]
    fn the_options_are_consistent() {
        Cli::command().debug_assert();
    }
}
