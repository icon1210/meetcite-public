# Included by nginx.conf in the server block and in every location with its own add_header.
add_header X-Content-Type-Options nosniff always;
add_header X-Frame-Options DENY always;
add_header Referrer-Policy same-origin always;
# Scripts, styles, fonts and API calls come only from this site. Styles allow inline because the
# waveform player injects its own <style>; recordings play from blob: URLs. Two exceptions for live
# captions: the recorder loads its audio processor (an AudioWorklet) from a blob: URL, and captions
# stream over a websocket to AssemblyAI (global or EU host, whichever ASSEMBLYAI_BASE_URL selects).
add_header Content-Security-Policy "default-src 'self'; script-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' wss://streaming.assemblyai.com wss://streaming.eu.assemblyai.com; font-src 'self' data:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" always;
# Microphone and screen sharing are used by the Record page; nothing else is.
add_header Permissions-Policy "microphone=(self), display-capture=(self), camera=(), geolocation=(), payment=(), usb=()" always;
