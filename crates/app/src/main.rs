//! Starts Niteni.

use std::process::ExitCode;

use clap::Parser;
use niteni::Cli;

#[tokio::main]
async fn main() -> ExitCode {
    match niteni::run(Cli::parse()).await {
        Ok(()) => ExitCode::SUCCESS,
        Err(error) => {
            eprintln!("Niteni can't start: {error}");
            ExitCode::FAILURE
        }
    }
}
