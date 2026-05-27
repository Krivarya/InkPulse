using InkPulse.Models;

namespace InkPulse.DTOs;

// ── Auth ──────────────────────────────────────────────────────────────────────

public record RegisterRequest(
    string Name,
    string Email,
    string Password,
    AccountType AccountType
);

public record LoginRequest(
    string Email,
    string Password
);

public record AuthResponse(
    string AccessToken,
    string RefreshToken,
    UserDto User
);

public record RefreshRequest(string RefreshToken);

// ── User ──────────────────────────────────────────────────────────────────────

public record UserDto(
    long Id,
    string Name,
    string Email,
    AccountType AccountType,
    DateTime CreatedAt
);

// ── Profile ───────────────────────────────────────────────────────────────────

public record ProfileDto(
    long Id,
    long UserId,
    string Description,
    string Contacts,
    string? AvatarBase64,
    string? AvatarMimeType,
    DateTime UpdatedAt,
    UserDto User,
    IEnumerable<ImageDto> Images
);

public record UpdateProfileRequest(
    string Description,
    string Contacts
);

public record UpdateAvatarRequest(
    string Base64Data,
    string MimeType
);

// ── Image ─────────────────────────────────────────────────────────────────────

public record ImageDto(long Id, string Base64Data, string? MimeType, DateTime CreatedAt);

public record AddImageRequest(
    string Base64Data,
    string? MimeType
);

// ── Review ────────────────────────────────────────────────────────────────────

public record ReviewDto(
    long Id,
    long AuthorId,
    string AuthorName,
    long TargetUserId,
    int Rating,
    string Text,
    DateTime CreatedAt
);

public record CreateReviewRequest(
    long TargetUserId,
    int Rating,
    string Text
);
