automated rahti deployment script:
```ps
# 1. Generate a unique tag using the current Date and Time (e.g., 20260417-153022)
$TAG = Get-Date -Format "yyyyMMdd-HHmmss"

# Define your registry URL to keep the code clean
$REGISTRY = "image-registry.apps.2.rahti.csc.fi/osil-game/osil-game"

Write-Host "Starting deployment for version: $TAG" -ForegroundColor Cyan

Write-Host "Rahti login in..." -ForegroundColor White
oc login --token=XXXXXXXXXXXXXXXXXXXXXXXXXX --server=XXXXXXXXXXXXXXXX

Write-Host "Docker login..." -ForegroundColor White
docker login -u user -p $(& oc whoami -t) image-registry.apps.2.rahti.csc.fi

# 2. Build the image with the new unique tag
docker build -t "osil-game:$TAG" "PATH_TO_DOCKERFILE_DIRECTORY"

# 3. Tag the image for Rahti
docker tag "osil-game:$TAG" "$REGISTRY:$TAG"

# 4. Push the image to the registry
docker push "$REGISTRY:$TAG"

# 5. Tell Rahti to update the deployment to use this exact new image
# (This automatically triggers the rollout restart!)
.\oc.exe set image deployment/osil-game osil-game="$REGISTRY:$TAG"

# 6. Wait for Rahti to start the new pod
Write-Host "Waiting for Rahti to spin up the new pod..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# 7. Show the status
.\oc.exe get pods
.\oc.exe get route

Write-Host "Deployment $TAG complete!" -ForegroundColor Green
```
If `oc` not in PATH, you can specify the full path to `oc.exe` in the script. Make sure to replace `PATH_TO_DOCKERFILE_DIRECTORY` with the actual path where your Dockerfile is located. Also, ensure that you have the necessary permissions and credentials to access the registry and deploy to Rahti.

