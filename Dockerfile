# 1. Use a lightweight Python base
FROM python:3.12-slim

# 3. Set the working directory
WORKDIR /app

RUN apt-get update && apt-get install -y \
    build-essential \
    python3-dev \
    && rm -rf /var/lib/apt/lists/*

# 3. Install dependencies
# (Ensure you have gunicorn in your requirements.txt)
COPY requirements.txt .
RUN pip install --upgrade pip
RUN pip install --no-cache-dir -r requirements.txt

# 4. Copy your application code
COPY . .

# 5. SETUP STORAGE PERMISSIONS FOR RAHTI
# Create the data directory explicitly
RUN mkdir -p /app/data

# Rahti runs containers with a random User ID but always Group ID 0 (root group).
# We must give Group 0 write permissions to the application folder and data folder.
RUN chgrp -R 0 /app && \
    chmod -R g=u /app

# 6. Expose the port (Rahti likes non-root ports)
EXPOSE 8080

# 7. Start the WSGI server (Gunicorn)
# pointing to the app object in app.py
CMD ["gunicorn", "--preload", "-w", "4", "-b", "0.0.0.0:8080", "--threads", "4", "--timeout", "180","--access-logfile","-","--error-logfile","-", "app:app"]