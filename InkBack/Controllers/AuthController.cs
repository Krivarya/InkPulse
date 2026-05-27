using InkPulse.Data;
using InkPulse.DTOs;
using InkPulse.Models;
using InkPulse.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InkPulse.Controllers;

[ApiController]
[Route("auth")]
public class AuthController(AppDbContext db, JwtService jwt) : ControllerBase
{
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest req)
    {
        if (await db.Users.AnyAsync(u => u.Email == req.Email))
            return Conflict(new { message = "Email already taken" });

        var user = new User
        {
            Name = req.Name,
            Email = req.Email.ToLowerInvariant(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            AccountType = req.AccountType,
            CreatedAt = DateTime.UtcNow
        };

        db.Users.Add(user);
        await db.SaveChangesAsync();

        // Создаём пустой профиль сразу
        db.Profiles.Add(new Profile { UserId = user.Id });
        await db.SaveChangesAsync();

        return await IssueTokens(user);
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == req.Email.ToLowerInvariant());
        if (user is null || !BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
            return Unauthorized(new { message = "Invalid credentials" });

        return await IssueTokens(user);
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh([FromBody] RefreshRequest req)
    {
        var stored = await db.RefreshTokens
            .Include(t => t.User)
            .FirstOrDefaultAsync(t => t.Token == req.RefreshToken);

        if (stored is null || stored.IsRevoked || stored.ExpiresAt < DateTime.UtcNow)
            return Unauthorized(new { message = "Invalid or expired refresh token" });

        // Rotate: старый отзываем, выдаём новый
        stored.IsRevoked = true;
        return await IssueTokens(stored.User);
    }

    // ── helpers ───────────────────────────────────────────────────────────────

    private async Task<IActionResult> IssueTokens(User user)
    {
        var accessToken = jwt.GenerateAccessToken(user);
        var (refreshRaw, expiresAt) = jwt.GenerateRefreshToken();

        db.RefreshTokens.Add(new RefreshToken
        {
            UserId = user.Id,
            Token = refreshRaw,
            ExpiresAt = expiresAt,
            CreatedAt = DateTime.UtcNow
        });
        await db.SaveChangesAsync();

        return Ok(new AuthResponse(
            accessToken,
            refreshRaw,
            ToDto(user)
        ));
    }

    private static UserDto ToDto(User u) =>
        new(u.Id, u.Name, u.Email, u.AccountType, u.CreatedAt);
}
