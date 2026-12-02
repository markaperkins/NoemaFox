/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

use minidump_analyzer::MinidumpAnalyzer;
use std::path::PathBuf;

fn main() {
    let Some(minidump) = std::env::args_os().nth(1).map(PathBuf::from) else {
        eprintln!("expected a local minidump path");
        std::process::exit(1);
    };

    if let Err(error) = MinidumpAnalyzer::new(&minidump).analyze() {
        eprintln!("minidump analyzer failed: {error}");
        std::process::exit(1);
    }
}
