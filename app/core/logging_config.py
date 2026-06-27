import logging
import sys

def setup_logging():
    # Define a clean, professional standard output format
    log_format = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
    
    # Configure root logging configuration to output to stdout
    logging.basicConfig(
        level=logging.INFO,
        format=log_format,
        handlers=[
            logging.StreamHandler(sys.stdout)
        ]
    )
    
    # Avoid duplicate or too verbose third party logs
    logging.getLogger("uvicorn.access").setLevel(logging.WARNING)
