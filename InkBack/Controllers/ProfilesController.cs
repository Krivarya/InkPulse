using InkPulse.Data;
using InkPulse.DTOs;
using InkPulse.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InkPulse.Controllers;

[ApiController]
[Route("profiles")]
public class ProfilesController(AppDbContext db) : ControllerBase
{
    // GET /profiles/{userId}
    [HttpGet("{userId:long}")]
    public async Task<IActionResult> GetProfile(long userId)
    {
        var profile = await db.Profiles
            .Include(p => p.User)
            .Include(p => p.Images)
            .FirstOrDefaultAsync(p => p.UserId == userId);

        if (profile is null) return NotFound();
        return Ok(ToDto(profile));
    }

    // PUT /profiles/me  — обновить описание и контакты
    [Authorize]
    [HttpPut("me")]
    public async Task<IActionResult> UpdateMyProfile([FromBody] UpdateProfileRequest req)
    {
        var userId = GetCurrentUserId();
        if (userId is null) return Unauthorized();

        var profile = await db.Profiles.FirstOrDefaultAsync(p => p.UserId == userId.Value);
        if (profile is null) return NotFound();

        profile.Description = req.Description;
        profile.Contacts = req.Contacts;
        profile.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();
        return NoContent();
    }

    // PUT /profiles/me/avatar  — сменить аватар
    [Authorize]
    [HttpPut("me/avatar")]
    public async Task<IActionResult> UpdateAvatar([FromBody] UpdateAvatarRequest req)
    {
        var userId = GetCurrentUserId();
        if (userId is null) return Unauthorized();

        var profile = await db.Profiles.FirstOrDefaultAsync(p => p.UserId == userId.Value);
        if (profile is null) return NotFound();

        if (string.IsNullOrWhiteSpace(req.Base64Data))
            return BadRequest(new { message = "Base64Data is required" });

        profile.AvatarBase64 = req.Base64Data;
        profile.AvatarMimeType = req.MimeType;
        profile.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();
        return NoContent();
    }

    // POST /profiles/me/images  — добавить фото в галерею
    [Authorize]
    [HttpPost("me/images")]
    public async Task<IActionResult> AddImage([FromBody] AddImageRequest req)
    {
        var userId = GetCurrentUserId();
        if (userId is null) return Unauthorized();

        var profile = await db.Profiles.FirstOrDefaultAsync(p => p.UserId == userId.Value);
        if (profile is null) return NotFound();

        if (string.IsNullOrWhiteSpace(req.Base64Data))
            return BadRequest(new { message = "Base64Data is required" });

        var image = new Image
        {
            ProfileId = profile.Id,
            Base64Data = req.Base64Data,
            MimeType = req.MimeType,
            CreatedAt = DateTime.UtcNow
        };

        db.Images.Add(image);
        await db.SaveChangesAsync();

        return Ok(new ImageDto(image.Id, image.Base64Data, image.MimeType, image.CreatedAt));
    }

    // DELETE /profiles/me/images/{imageId}  — удалить фото из галереи
    [Authorize]
    [HttpDelete("me/images/{imageId:long}")]
    public async Task<IActionResult> DeleteImage(long imageId)
    {
        var userId = GetCurrentUserId();
        if (userId is null) return Unauthorized();

        var profile = await db.Profiles.FirstOrDefaultAsync(p => p.UserId == userId.Value);
        if (profile is null) return NotFound();

        var image = await db.Images.FirstOrDefaultAsync(i => i.Id == imageId && i.ProfileId == profile.Id);
        if (image is null) return NotFound();

        db.Images.Remove(image);
        await db.SaveChangesAsync();
        return NoContent();
    }

    // ── helpers ───────────────────────────────────────────────────────────────

    private long? GetCurrentUserId()
    {
        var sub = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
               ?? User.FindFirst("sub")?.Value;
        return long.TryParse(sub, out var id) ? id : null;
    }

    private static ProfileDto ToDto(Profile p) => new(
        p.Id,
        p.UserId,
        p.Description,
        p.Contacts,
        p.AvatarBase64,
        p.AvatarMimeType,
        p.UpdatedAt,
        new UserDto(p.User.Id, p.User.Name, p.User.Email, p.User.AccountType, p.User.CreatedAt),
        p.Images.Select(i => new ImageDto(i.Id, i.Base64Data, i.MimeType, i.CreatedAt))
    );
}
