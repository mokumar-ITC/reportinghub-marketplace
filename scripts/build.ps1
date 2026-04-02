Write-Host "Building React frontend..."
cd app/frontend
npm install
npm run build

Write-Host "Copying React build into backend..."
Copy-Item -Recurse -Force build/* ../backend/wwwroot/

Write-Host "Publishing .NET backend..."
cd ../backend
dotnet publish -c Release -o publish
