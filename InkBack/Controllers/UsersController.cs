using InkPulse.Data;
using InkPulse.DTOs;
using InkPulse.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InkPulse.Controllers;

[ApiController]
[Route("users")]
public class UsersController(AppDbContext db) : ControllerBase
{
    // GET /users  — все пользователи
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await QueryUsers(null));

    // GET /users/masters
    [HttpGet("masters")]
    public async Task<IActionResult> GetMasters() =>
        Ok(await QueryUsers(AccountType.TattooMaster));

    // GET /users/designers
    [HttpGet("designers")]
    public async Task<IActionResult> GetDesigners() =>
        Ok(await QueryUsers(AccountType.Designer));

    // GET /users/{id}
    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(long id)
    {
        var user = await db.Users.FindAsync(id);
        if (user is null) return NotFound();
        return Ok(ToDto(user));
    }

    // GET /users/me  — текущий авторизованный пользователь
    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> GetMe()
    {
        var userId = GetCurrentUserId();
        if (userId is null) return Unauthorized();

        var user = await db.Users.FindAsync(userId.Value);
        if (user is null) return NotFound();
        return Ok(ToDto(user));
    }

    private async Task<IEnumerable<UserDto>> QueryUsers(AccountType? type)
    {
        var q = db.Users.AsQueryable();
        if (type.HasValue) q = q.Where(u => u.AccountType == type.Value);
        return await q.Select(u => ToDto(u)).ToListAsync();
    }

    private long? GetCurrentUserId()
    {
        var sub = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
               ?? User.FindFirst("sub")?.Value;
        return long.TryParse(sub, out var id) ? id : null;
    }

    private static UserDto ToDto(User u) =>
        new(u.Id, u.Name, u.Email, u.AccountType, u.CreatedAt);
}
