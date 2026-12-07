"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCertificate = createCertificate;
const aws = __importStar(require("@pulumi/aws"));
const pulumi = __importStar(require("@pulumi/pulumi"));
/**
 * Creates an ACM certificate (ECDSA P-256) and validates it via DNS records in the given hosted zone.
 *
 * A wildcard domain and its base domain (`*.example.com` and `example.com`) share the same validation record.
 * Listing both creates two record resources for the same DNS record; removing one of them later deletes the record.
 */
function createCertificate(args) {
    var _a;
    const sans = (_a = args.subjectAlternativeNames) !== null && _a !== void 0 ? _a : [];
    const cert = new aws.acm.Certificate(args.name, {
        region: args.region,
        domainName: args.domain,
        subjectAlternativeNames: sans,
        validationMethod: "DNS",
        keyAlgorithm: "EC_prime256v1",
    });
    // The order of domainValidationOptions is not guaranteed, so each domain looks up its own option.
    const records = [args.domain, ...sans].map((domain, i) => {
        const option = pulumi.all([cert.domainValidationOptions, domain]).apply(([options, d]) => {
            const match = options.find(o => o.domainName === d);
            if (!match) {
                throw new Error(`No DNS validation option for ${d}`);
            }
            return match;
        });
        return new aws.route53.Record(`${args.name}-validation-${i}`, {
            // ACM uses the same validation record for a domain across certificates of an account, so it may already exist.
            allowOverwrite: true,
            name: option.resourceRecordName,
            records: [option.resourceRecordValue],
            ttl: 60,
            type: option.resourceRecordType,
            zoneId: args.hostedZone.zoneId,
        }, {
            // up to 3.3.2 records were named after their domain
            aliases: [{ name: pulumi.interpolate `${args.name}-${domain}` }],
        });
    });
    return new aws.acm.CertificateValidation(args.name, {
        region: args.region,
        certificateArn: cert.arn,
        validationRecordFqdns: records.map(r => r.fqdn),
    });
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY2VydC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy93ZWJzaXRlL2NlcnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQVNBLDhDQXVDQztBQWhERCxpREFBbUM7QUFDbkMsdURBQXlDO0FBRXpDOzs7OztHQUtHO0FBQ0gsU0FBZ0IsaUJBQWlCLENBQUMsSUFBMkI7O0lBQ3pELE1BQU0sSUFBSSxHQUFHLE1BQUEsSUFBSSxDQUFDLHVCQUF1QixtQ0FBSSxFQUFFLENBQUM7SUFDaEQsTUFBTSxJQUFJLEdBQUcsSUFBSSxHQUFHLENBQUMsR0FBRyxDQUFDLFdBQVcsQ0FBQyxJQUFJLENBQUMsSUFBSSxFQUFFO1FBQzVDLE1BQU0sRUFBRSxJQUFJLENBQUMsTUFBTTtRQUNuQixVQUFVLEVBQUUsSUFBSSxDQUFDLE1BQU07UUFDdkIsdUJBQXVCLEVBQUUsSUFBSTtRQUM3QixnQkFBZ0IsRUFBRSxLQUFLO1FBQ3ZCLFlBQVksRUFBRSxlQUFlO0tBQ2hDLENBQUMsQ0FBQztJQUVILGtHQUFrRztJQUNsRyxNQUFNLE9BQU8sR0FBRyxDQUFDLElBQUksQ0FBQyxNQUFNLEVBQUUsR0FBRyxJQUFJLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEVBQUU7UUFDckQsTUFBTSxNQUFNLEdBQUcsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyx1QkFBdUIsRUFBRSxNQUFNLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsT0FBTyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUU7WUFDckYsTUFBTSxLQUFLLEdBQUcsT0FBTyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxVQUFVLEtBQUssQ0FBQyxDQUFDLENBQUM7WUFDcEQsSUFBSSxDQUFDLEtBQUssRUFBRSxDQUFDO2dCQUNULE1BQU0sSUFBSSxLQUFLLENBQUMsZ0NBQWdDLENBQUMsRUFBRSxDQUFDLENBQUM7WUFDekQsQ0FBQztZQUNELE9BQU8sS0FBSyxDQUFDO1FBQ2pCLENBQUMsQ0FBQyxDQUFDO1FBRUgsT0FBTyxJQUFJLEdBQUcsQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLEdBQUcsSUFBSSxDQUFDLElBQUksZUFBZSxDQUFDLEVBQUUsRUFBRTtZQUMxRCwrR0FBK0c7WUFDL0csY0FBYyxFQUFFLElBQUk7WUFDcEIsSUFBSSxFQUFFLE1BQU0sQ0FBQyxrQkFBa0I7WUFDL0IsT0FBTyxFQUFFLENBQUMsTUFBTSxDQUFDLG1CQUFtQixDQUFDO1lBQ3JDLEdBQUcsRUFBRSxFQUFFO1lBQ1AsSUFBSSxFQUFFLE1BQU0sQ0FBQyxrQkFBa0I7WUFDL0IsTUFBTSxFQUFFLElBQUksQ0FBQyxVQUFVLENBQUMsTUFBTTtTQUNqQyxFQUFFO1lBQ0Msb0RBQW9EO1lBQ3BELE9BQU8sRUFBRSxDQUFDLEVBQUUsSUFBSSxFQUFFLE1BQU0sQ0FBQyxXQUFXLENBQUEsR0FBRyxJQUFJLENBQUMsSUFBSSxJQUFJLE1BQU0sRUFBRSxFQUFFLENBQUM7U0FDbEUsQ0FBQyxDQUFDO0lBQ1AsQ0FBQyxDQUFDLENBQUM7SUFFSCxPQUFPLElBQUksR0FBRyxDQUFDLEdBQUcsQ0FBQyxxQkFBcUIsQ0FBQyxJQUFJLENBQUMsSUFBSSxFQUFFO1FBQ2hELE1BQU0sRUFBRSxJQUFJLENBQUMsTUFBTTtRQUNuQixjQUFjLEVBQUUsSUFBSSxDQUFDLEdBQUc7UUFDeEIscUJBQXFCLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUM7S0FDbEQsQ0FBQyxDQUFDO0FBQ1AsQ0FBQyIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCAqIGFzIGF3cyBmcm9tIFwiQHB1bHVtaS9hd3NcIjtcbmltcG9ydCAqIGFzIHB1bHVtaSBmcm9tIFwiQHB1bHVtaS9wdWx1bWlcIjtcblxuLyoqXG4gKiBDcmVhdGVzIGFuIEFDTSBjZXJ0aWZpY2F0ZSAoRUNEU0EgUC0yNTYpIGFuZCB2YWxpZGF0ZXMgaXQgdmlhIEROUyByZWNvcmRzIGluIHRoZSBnaXZlbiBob3N0ZWQgem9uZS5cbiAqXG4gKiBBIHdpbGRjYXJkIGRvbWFpbiBhbmQgaXRzIGJhc2UgZG9tYWluIChgKi5leGFtcGxlLmNvbWAgYW5kIGBleGFtcGxlLmNvbWApIHNoYXJlIHRoZSBzYW1lIHZhbGlkYXRpb24gcmVjb3JkLlxuICogTGlzdGluZyBib3RoIGNyZWF0ZXMgdHdvIHJlY29yZCByZXNvdXJjZXMgZm9yIHRoZSBzYW1lIEROUyByZWNvcmQ7IHJlbW92aW5nIG9uZSBvZiB0aGVtIGxhdGVyIGRlbGV0ZXMgdGhlIHJlY29yZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUNlcnRpZmljYXRlKGFyZ3M6IENyZWF0ZUNlcnRpZmljYXRlQXJncyk6IGF3cy5hY20uQ2VydGlmaWNhdGVWYWxpZGF0aW9uIHtcbiAgICBjb25zdCBzYW5zID0gYXJncy5zdWJqZWN0QWx0ZXJuYXRpdmVOYW1lcyA/PyBbXTtcbiAgICBjb25zdCBjZXJ0ID0gbmV3IGF3cy5hY20uQ2VydGlmaWNhdGUoYXJncy5uYW1lLCB7XG4gICAgICAgIHJlZ2lvbjogYXJncy5yZWdpb24sXG4gICAgICAgIGRvbWFpbk5hbWU6IGFyZ3MuZG9tYWluLFxuICAgICAgICBzdWJqZWN0QWx0ZXJuYXRpdmVOYW1lczogc2FucyxcbiAgICAgICAgdmFsaWRhdGlvbk1ldGhvZDogXCJETlNcIixcbiAgICAgICAga2V5QWxnb3JpdGhtOiBcIkVDX3ByaW1lMjU2djFcIixcbiAgICB9KTtcblxuICAgIC8vIFRoZSBvcmRlciBvZiBkb21haW5WYWxpZGF0aW9uT3B0aW9ucyBpcyBub3QgZ3VhcmFudGVlZCwgc28gZWFjaCBkb21haW4gbG9va3MgdXAgaXRzIG93biBvcHRpb24uXG4gICAgY29uc3QgcmVjb3JkcyA9IFthcmdzLmRvbWFpbiwgLi4uc2Fuc10ubWFwKChkb21haW4sIGkpID0+IHtcbiAgICAgICAgY29uc3Qgb3B0aW9uID0gcHVsdW1pLmFsbChbY2VydC5kb21haW5WYWxpZGF0aW9uT3B0aW9ucywgZG9tYWluXSkuYXBwbHkoKFtvcHRpb25zLCBkXSkgPT4ge1xuICAgICAgICAgICAgY29uc3QgbWF0Y2ggPSBvcHRpb25zLmZpbmQobyA9PiBvLmRvbWFpbk5hbWUgPT09IGQpO1xuICAgICAgICAgICAgaWYgKCFtYXRjaCkge1xuICAgICAgICAgICAgICAgIHRocm93IG5ldyBFcnJvcihgTm8gRE5TIHZhbGlkYXRpb24gb3B0aW9uIGZvciAke2R9YCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByZXR1cm4gbWF0Y2g7XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBuZXcgYXdzLnJvdXRlNTMuUmVjb3JkKGAke2FyZ3MubmFtZX0tdmFsaWRhdGlvbi0ke2l9YCwge1xuICAgICAgICAgICAgLy8gQUNNIHVzZXMgdGhlIHNhbWUgdmFsaWRhdGlvbiByZWNvcmQgZm9yIGEgZG9tYWluIGFjcm9zcyBjZXJ0aWZpY2F0ZXMgb2YgYW4gYWNjb3VudCwgc28gaXQgbWF5IGFscmVhZHkgZXhpc3QuXG4gICAgICAgICAgICBhbGxvd092ZXJ3cml0ZTogdHJ1ZSxcbiAgICAgICAgICAgIG5hbWU6IG9wdGlvbi5yZXNvdXJjZVJlY29yZE5hbWUsXG4gICAgICAgICAgICByZWNvcmRzOiBbb3B0aW9uLnJlc291cmNlUmVjb3JkVmFsdWVdLFxuICAgICAgICAgICAgdHRsOiA2MCxcbiAgICAgICAgICAgIHR5cGU6IG9wdGlvbi5yZXNvdXJjZVJlY29yZFR5cGUsXG4gICAgICAgICAgICB6b25lSWQ6IGFyZ3MuaG9zdGVkWm9uZS56b25lSWQsXG4gICAgICAgIH0sIHtcbiAgICAgICAgICAgIC8vIHVwIHRvIDMuMy4yIHJlY29yZHMgd2VyZSBuYW1lZCBhZnRlciB0aGVpciBkb21haW5cbiAgICAgICAgICAgIGFsaWFzZXM6IFt7IG5hbWU6IHB1bHVtaS5pbnRlcnBvbGF0ZWAke2FyZ3MubmFtZX0tJHtkb21haW59YCB9XSxcbiAgICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICByZXR1cm4gbmV3IGF3cy5hY20uQ2VydGlmaWNhdGVWYWxpZGF0aW9uKGFyZ3MubmFtZSwge1xuICAgICAgICByZWdpb246IGFyZ3MucmVnaW9uLFxuICAgICAgICBjZXJ0aWZpY2F0ZUFybjogY2VydC5hcm4sXG4gICAgICAgIHZhbGlkYXRpb25SZWNvcmRGcWRuczogcmVjb3Jkcy5tYXAociA9PiByLmZxZG4pLFxuICAgIH0pO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENyZWF0ZUNlcnRpZmljYXRlQXJncyB7XG4gICAgbmFtZTogc3RyaW5nO1xuICAgIGRvbWFpbjogcHVsdW1pLklucHV0PHN0cmluZz47XG4gICAgaG9zdGVkWm9uZTogYXdzLnJvdXRlNTMuWm9uZTtcbiAgICBzdWJqZWN0QWx0ZXJuYXRpdmVOYW1lcz86IHB1bHVtaS5JbnB1dDxzdHJpbmc+W107XG4gICAgcmVnaW9uOiBzdHJpbmc7XG59XG4iXX0=