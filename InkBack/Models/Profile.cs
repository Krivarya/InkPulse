namespace InkPulse.Models;

public class Profile
{
    public long Id { get; set; }
    public long UserId { get; set; }
    public string Description { get; set; } = string.Empty;
    public string Contacts { get; set; } = string.Empty;
    // Аватар хранится отдельно от галереи работ
    public string? AvatarBase64 { get; set; }
    public string? AvatarMimeType { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public User User { get; set; } = null!;
    public ICollection<Image> Images { get; set; } = [];
}

public class Image
{
    public long Id { get; set; }
    public long ProfileId { get; set; }
    public string Base64Data { get; set; } = string.Empty;
    public string? MimeType { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Profile Profile { get; set; } = null!;
}
