import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';

import '../controllers/post_controller.dart';

class ResultsScreen extends StatelessWidget {
  const ResultsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final controller = context.watch<PostController>();
    final platforms = controller.optimizedContent.keys.toList();

    if (platforms.isEmpty) {
      return Scaffold(
        appBar: AppBar(title: const Text('Results')),
        body: const Center(child: Text('Nothing generated yet')),
      );
    }

    return DefaultTabController(
      length: platforms.length,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Results'),
          bottom: TabBar(tabs: platforms.map((p) => Tab(text: p)).toList()),
        ),
        body: TabBarView(
          children: platforms.map((platform) {
            final content = controller.optimizedContent[platform]!;
            final distribution = controller.distributionResults[platform];

            return Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: SingleChildScrollView(
                      child: Text(content.content, style: Theme.of(context).textTheme.bodyLarge),
                    ),
                  ),
                  if (content.hashtags.isNotEmpty) ...[
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 6,
                      children: content.hashtags.map((tag) => Chip(label: Text('#$tag'))).toList(),
                    ),
                  ],
                  if (distribution != null) ...[
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Icon(
                          distribution.isSent ? Icons.check_circle : Icons.error,
                          color: distribution.isSent ? Colors.green : Colors.red,
                          size: 18,
                        ),
                        const SizedBox(width: 6),
                        Text(distribution.isSent ? 'Posted' : 'Failed: ${distribution.error ?? "unknown error"}'),
                      ],
                    ),
                  ],
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton.icon(
                          icon: const Icon(Icons.copy),
                          label: const Text('Copy'),
                          onPressed: () async {
                            await Clipboard.setData(ClipboardData(text: content.content));
                            if (context.mounted) {
                              ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(content: Text('Copied to clipboard')),
                              );
                            }
                          },
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: FilledButton.icon(
                          key: const Key('postAllButton'),
                          icon: const Icon(Icons.send),
                          label: const Text('Post to platforms'),
                          onPressed: controller.status == PostCreationStatus.distributing
                              ? null
                              : () => controller.distribute(),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            );
          }).toList(),
        ),
      ),
    );
  }
}
