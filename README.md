automated rahti deployment script:
```ps
./oc.exe login --token=xxxxxxxxxx --server=xxxxx
docker login -u user -p $(& "PATH_TO_OC.EXE" whoami -t) image-registry.apps.2.rahti.csc.fi
docker build -t osil-game "C:\Users\user\PycharmProjects\E-HealthBackEnd"
docker tag osil-game image-registry.apps.2.rahti.csc.fi/osil-game/osil-game:latest
docker push image-registry.apps.2.rahti.csc.fi/osil-game/osil-game:latest
.\oc.exe rollout restart deployment/osil-game
.\oc.exe get route
```
if you have oc installed in the system path just use the command without the path to oc.exe (`oc login ...` instead of `./oc.exe login ...`).
