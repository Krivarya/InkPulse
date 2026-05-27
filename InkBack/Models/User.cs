namespace InkPulse.Models;

public enum AccountType
{
    User,
    TattooMaster,
    Designer
}

public class User
{
    public long Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public AccountType AccountType { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Profile? Profile { get; set; }
    public ICollection<Review> WrittenReviews { get; set; } = [];
    public ICollection<Review> ReceivedReviews { get; set; } = [];
    public ICollection<RefreshToken> RefreshTokens { get; set; } = [];
}
