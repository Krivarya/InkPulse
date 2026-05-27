using InkPulse.Models;
using Microsoft.EntityFrameworkCore;

namespace InkPulse.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Profile> Profiles => Set<Profile>();
    public DbSet<Image> Images => Set<Image>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(e =>
        {
            e.ToTable("users");
            e.HasKey(u => u.Id);
            e.Property(u => u.Email).IsRequired().HasMaxLength(256);
            e.HasIndex(u => u.Email).IsUnique();
            e.Property(u => u.Name).IsRequired().HasMaxLength(256);
            e.Property(u => u.AccountType).HasConversion<string>().HasMaxLength(32);
        });

        modelBuilder.Entity<Profile>(e =>
        {
            e.ToTable("profiles");
            e.HasKey(p => p.Id);
            e.HasOne(p => p.User)
             .WithOne(u => u.Profile)
             .HasForeignKey<Profile>(p => p.UserId)
             .OnDelete(DeleteBehavior.Cascade);
            e.Property(p => p.Description).HasColumnType("text");
            e.Property(p => p.Contacts).HasColumnType("text");
            // Аватар — отдельный longtext, не зависит от галереи
            e.Property(p => p.AvatarBase64).HasColumnType("longtext");
            e.Property(p => p.AvatarMimeType).HasMaxLength(64);
        });

        modelBuilder.Entity<Image>(e =>
        {
            e.ToTable("images");
            e.HasKey(i => i.Id);
            e.HasOne(i => i.Profile)
             .WithMany(p => p.Images)
             .HasForeignKey(i => i.ProfileId)
             .OnDelete(DeleteBehavior.Cascade);
            e.Property(i => i.Base64Data).HasColumnType("longtext");
            e.Property(i => i.MimeType).HasMaxLength(64);
        });

        modelBuilder.Entity<Review>(e =>
        {
            e.ToTable("reviews");
            e.HasKey(r => r.Id);
            e.HasOne(r => r.Author)
             .WithMany(u => u.WrittenReviews)
             .HasForeignKey(r => r.AuthorId)
             .OnDelete(DeleteBehavior.Restrict);
            e.HasOne(r => r.TargetUser)
             .WithMany(u => u.ReceivedReviews)
             .HasForeignKey(r => r.TargetUserId)
             .OnDelete(DeleteBehavior.Cascade);
            e.Property(r => r.Text).HasColumnType("text");
            e.Property(r => r.Rating).IsRequired();
        });

        modelBuilder.Entity<RefreshToken>(e =>
        {
            e.ToTable("refresh_tokens");
            e.HasKey(t => t.Id);
            e.HasOne(t => t.User)
             .WithMany(u => u.RefreshTokens)
             .HasForeignKey(t => t.UserId)
             .OnDelete(DeleteBehavior.Cascade);
            e.Property(t => t.Token).HasColumnType("text");
        });
    }
}
