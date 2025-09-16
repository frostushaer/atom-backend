$body = @{
    slug = "test-embedding-post"
    title = "Testing Free Embeddings"
    metaDescription = "A test post to verify that free Hugging Face embeddings work correctly"
    content = @(
        @{
            type = "paragraph"
            data = @{
                text = "This is a test post to verify that our free embedding generation using Hugging Face transformers is working correctly in the production environment."
            }
        }
    )
    tags = @("test", "embeddings")
    categories = @("Technology")
    status = "published"
} | ConvertTo-Json -Depth 10

$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer your-secure-api-key-here"
}

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/admin/posts" -Method POST -Headers $headers -Body $body
    Write-Host "Post created successfully!" -ForegroundColor Green
    Write-Host "Response:" -ForegroundColor Cyan
    $response | ConvertTo-Json -Depth 5
} catch {
    Write-Host "Error creating post:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Yellow
}