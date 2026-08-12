class AnalyticsSummary {
  final int total;
  final int succeeded;
  final int failed;

  const AnalyticsSummary({required this.total, required this.succeeded, required this.failed});

  factory AnalyticsSummary.fromJson(Map<String, dynamic> json) {
    return AnalyticsSummary(
      total: json['total'] as int? ?? 0,
      succeeded: json['succeeded'] as int? ?? 0,
      failed: json['failed'] as int? ?? 0,
    );
  }

  double get successRate => total == 0 ? 0 : succeeded / total;
}
