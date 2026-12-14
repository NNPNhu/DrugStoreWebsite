using System.Formats.Asn1;
using DrugStoreWebSiteData.Application.Interfaces;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Processing;

namespace DrugStoreWebSiteData.Infrastructure.Services;

public class ImageService : IImageService
{
    private readonly IWebHostEnvironment _webHostEnvironment;
    private readonly ILogger<ImageService> _logger;
    private const int DefaultImageWidth = 800;

    public ImageService(
        IWebHostEnvironment webHostEnvironment,
        ILogger<ImageService> logger)
    {
        _webHostEnvironment = webHostEnvironment;
        _logger = logger;
    }

    public async Task<string> SaveImageAsync(IFormFile imageFile)
    {
        if (imageFile == null || imageFile.Length == 0)
        {
            _logger.LogError("Can not find any image.");
            return null;
        }

        // Physical URL: .../DrugStoreWebSiteData.Api/wwwroot/images/products
        var uploadPath = Path.Combine(_webHostEnvironment.WebRootPath, "images", "products");
        if (!Directory.Exists(uploadPath))
        {
            Directory.CreateDirectory(uploadPath);
        }

        // Create file name (Use .webp for performance)
        var fileName = $"{Guid.NewGuid()}{Path.GetExtension(imageFile.FileName)}";
        var filePath = Path.Combine(uploadPath, fileName);

        // 3. Resize and save (Use ImageSharp)
        using (var image = await Image.LoadAsync(imageFile.OpenReadStream()))
        {
            // Resize follow the default shape
            image.Mutate(x => x.Resize(new ResizeOptions
            {
                Size = new Size(DefaultImageWidth, 0),
                Mode = ResizeMode.Max
            }));

            // Save file
            await image.SaveAsync(filePath);
        }

        // Return public URL
        // exxx: /images/products/panadol.jpg
        return $"/images/products/{fileName}";
    }
    
    public void DeleteImage(string imageUrl)
    {
        if (string.IsNullOrEmpty(imageUrl)) return;
        
        // Change URL to pysical (ex: /images/products/file.jpg)
        var fileName = Path.GetFileName(imageUrl);
        var filePath = Path.Combine(_webHostEnvironment.WebRootPath, "images", "products", fileName);
        
        if (File.Exists(filePath))
        {
            File.Delete(filePath);
        }
    }
}