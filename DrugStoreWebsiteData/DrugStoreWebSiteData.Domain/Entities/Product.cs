namespace DrugStoreWebSiteData.Domain.Entities
{
    public class Product
    {
        public Guid Id { get; private set; }
        public string Name { get; private set; }
        public string Description { get; private set; }
        public decimal Price { get; private set; }
        public int Stock { get; private set; }
        public string ImageUrl { get; private set; }
        public bool IsActive { get; private set; } = true;
        public string UpdatedBy { get; private set; }
        public DateTime UpdatedAt { get; private set; }

        // Foreign Key
        public Guid CategoryId { get; private set; }

        // Navigation property
        public Category Category { get; private set; } = null!;

        private Product() { }

        public Product(string name, string description, decimal price, int stock, Guid categoryId)
        {
            Id = Guid.NewGuid();
            Name = name;
            Description = description ?? string.Empty;
            Price = price;
            Stock = stock;
            CategoryId = categoryId;
            UpdatedAt = DateTime.UtcNow;
            UpdatedBy = string.Empty;
        }

        public void UpdateStatus(bool status, string updatedBy, DateTime updatedAt)
        {
            IsActive = status;
            UpdatedAt = updatedAt;
            UpdatedBy = updatedBy;
        }


        /// <summary>
        /// Updates the product details.
        /// </summary>
        public void UpdateDetails(string name, string description, decimal price, int stock, string imageUrl, Guid categoryId)
        {
            Name = name;
            Description = description ?? string.Empty;
            Price = price;
            Stock = stock;
            ImageUrl = imageUrl ?? string.Empty;
            CategoryId = categoryId;
            UpdatedAt = DateTime.UtcNow;
            UpdatedBy = string.Empty;
        }

        public void DecreaseStock(int quantity)
        {
            if (quantity <= 0)
                throw new ArgumentException("Quantity must be greater than zero.");

            if (Stock < quantity)
                throw new InvalidOperationException("Not enough stock.");

            Stock -= quantity;
        }

    }
}