using System.ComponentModel.DataAnnotations;

public class ForgetPasswordRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; set; }
}
