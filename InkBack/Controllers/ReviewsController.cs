using InkPulse.Data;
using InkPulse.DTOs;
using InkPulse.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InkPulse.Controllers;

[ApiController]
[Route("reviews")]
public class ReviewsController(AppDbContext db) : ControllerBase
{
    [HttpGet("user/{userId:long}")]
    public async Task<IActionResult> GetForUser(long userId)
    {
        var reviews = await db.Reviews
            .Include(r => r.Author)
            .Where(r => r.TargetUserId == userId)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => ToDto(r))
            .ToListAsync();

        return Ok(reviews);
    }

    [HttpGet("rating/{userId:long}")]
    public async Task<IActionResult> GetRating(long userId)
    {
        var reviews = await db.Reviews
            .Where(r => r.TargetUserId == userId)
            .ToListAsync();

        var averageRating = reviews.Any() ? reviews.Average(r => r.Rating) : 0;
        var reviewCount = reviews.Count;

        return Ok(new UserRatingDto(userId, averageRating, reviewCount));
    }

    [HttpPost("ratings/batch")]
    public async Task<IActionResult> GetRatingsBatch([FromBody] BatchRatingRequest request)
    {
        if (request.UserIds == null || !request.UserIds.Any())
            return Ok(new List<UserRatingDto>());

        var ratings = new List<UserRatingDto>();
        
        foreach (var userId in request.UserIds)
        {
            var reviews = await db.Reviews
                .Where(r => r.TargetUserId == userId)
                .ToListAsync();
            
            var averageRating = reviews.Any() ? reviews.Average(r => r.Rating) : 0;
            var reviewCount = reviews.Count;
            
            ratings.Add(new UserRatingDto(userId, averageRating, reviewCount));
        }

        return Ok(ratings);
    }

    [Authorize]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateReviewRequest req)
    {
        var authorId = GetCurrentUserId();
        if (authorId is null) return Unauthorized();

        if (req.Rating < 1 || req.Rating > 5)
            return BadRequest(new { message = "Rating must be between 1 and 5" });

        if (!await db.Users.AnyAsync(u => u.Id == req.TargetUserId))
            return NotFound(new { message = "Target user not found" });

        if (authorId.Value == req.TargetUserId)
            return BadRequest(new { message = "Cannot review yourself" });

        var review = new Review
        {
            AuthorId = authorId.Value,
            TargetUserId = req.TargetUserId,
            Rating = req.Rating,
            Text = req.Text,
            CreatedAt = DateTime.UtcNow
        };

        db.Reviews.Add(review);
        await db.SaveChangesAsync();

        await db.Entry(review).Reference(r => r.Author).LoadAsync();
        return Ok(ToDto(review));
    }

    [Authorize]
    [HttpPut("{reviewId:long}")]
    public async Task<IActionResult> Update(long reviewId, [FromBody] UpdateReviewRequest req)
    {
        var userId = GetCurrentUserId();
        if (userId is null) return Unauthorized();

        var review = await db.Reviews
            .Include(r => r.Author)
            .FirstOrDefaultAsync(r => r.Id == reviewId);
        
        if (review is null)
            return NotFound(new { message = "Review not found" });

        if (review.AuthorId != userId.Value)
            return Forbid("You can only update your own reviews");

        if (req.Rating < 1 || req.Rating > 5)
            return BadRequest(new { message = "Rating must be between 1 and 5" });

        if (string.IsNullOrWhiteSpace(req.Text))
            return BadRequest(new { message = "Review text cannot be empty" });

        review.Rating = req.Rating;
        review.Text = req.Text;
        
        await db.SaveChangesAsync();

        return Ok(ToDto(review));
    }

    [Authorize]
    [HttpDelete("{reviewId:long}")]
    public async Task<IActionResult> Delete(long reviewId)
    {
        var userId = GetCurrentUserId();
        if (userId is null) return Unauthorized();

        var review = await db.Reviews.FindAsync(reviewId);
        
        if (review is null)
            return NotFound(new { message = "Review not found" });

        if (review.AuthorId != userId.Value)
            return Forbid("You can only delete your own reviews");

        db.Reviews.Remove(review);
        await db.SaveChangesAsync();

        return NoContent(); // 204
    }

    private long? GetCurrentUserId()
    {
        var sub = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
               ?? User.FindFirst("sub")?.Value;
        return long.TryParse(sub, out var id) ? id : null;
    }

    private static ReviewDto ToDto(Review r) =>
        new(r.Id, r.AuthorId, r.Author.Name, r.TargetUserId, r.Rating, r.Text, r.CreatedAt);
}

public class CreateReviewRequest
{
    public long TargetUserId { get; set; }
    public int Rating { get; set; }
    public string Text { get; set; } = string.Empty;
}

public class UpdateReviewRequest
{
    public int Rating { get; set; }
    public string Text { get; set; } = string.Empty;
}

public class BatchRatingRequest
{
    public List<long> UserIds { get; set; } = new();
}

public class UserRatingDto
{
    public long UserId { get; set; }
    public double AverageRating { get; set; }
    public int ReviewCount { get; set; }

    public UserRatingDto(long userId, double averageRating, int reviewCount)
    {
        UserId = userId;
        AverageRating = averageRating;
        ReviewCount = reviewCount;
    }
}