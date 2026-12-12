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
 * Creates an ACM certificate (ECDSA P-384) and validates it via DNS records in the given hosted zone.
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
        keyAlgorithm: "EC_secp384r1",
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY2VydC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy93ZWJzaXRlL2NlcnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQVNBLDhDQXVDQztBQWhERCxpREFBbUM7QUFDbkMsdURBQXlDO0FBRXpDOzs7OztHQUtHO0FBQ0gsU0FBZ0IsaUJBQWlCLENBQUMsSUFBMkI7O0lBQ3pELE1BQU0sSUFBSSxHQUFHLE1BQUEsSUFBSSxDQUFDLHVCQUF1QixtQ0FBSSxFQUFFLENBQUM7SUFDaEQsTUFBTSxJQUFJLEdBQUcsSUFBSSxHQUFHLENBQUMsR0FBRyxDQUFDLFdBQVcsQ0FBQyxJQUFJLENBQUMsSUFBSSxFQUFFO1FBQzVDLE1BQU0sRUFBRSxJQUFJLENBQUMsTUFBTTtRQUNuQixVQUFVLEVBQUUsSUFBSSxDQUFDLE1BQU07UUFDdkIsdUJBQXVCLEVBQUUsSUFBSTtRQUM3QixnQkFBZ0IsRUFBRSxLQUFLO1FBQ3ZCLFlBQVksRUFBRSxjQUFjO0tBQy9CLENBQUMsQ0FBQztJQUVILGtHQUFrRztJQUNsRyxNQUFNLE9BQU8sR0FBRyxDQUFDLElBQUksQ0FBQyxNQUFNLEVBQUUsR0FBRyxJQUFJLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEVBQUU7UUFDckQsTUFBTSxNQUFNLEdBQUcsTUFBTSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQyx1QkFBdUIsRUFBRSxNQUFNLENBQUMsQ0FBQyxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsT0FBTyxFQUFFLENBQUMsQ0FBQyxFQUFFLEVBQUU7WUFDckYsTUFBTSxLQUFLLEdBQUcsT0FBTyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxVQUFVLEtBQUssQ0FBQyxDQUFDLENBQUM7WUFDcEQsSUFBSSxDQUFDLEtBQUssRUFBRSxDQUFDO2dCQUNULE1BQU0sSUFBSSxLQUFLLENBQUMsZ0NBQWdDLENBQUMsRUFBRSxDQUFDLENBQUM7WUFDekQsQ0FBQztZQUNELE9BQU8sS0FBSyxDQUFDO1FBQ2pCLENBQUMsQ0FBQyxDQUFDO1FBRUgsT0FBTyxJQUFJLEdBQUcsQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLEdBQUcsSUFBSSxDQUFDLElBQUksZUFBZSxDQUFDLEVBQUUsRUFBRTtZQUMxRCwrR0FBK0c7WUFDL0csY0FBYyxFQUFFLElBQUk7WUFDcEIsSUFBSSxFQUFFLE1BQU0sQ0FBQyxrQkFBa0I7WUFDL0IsT0FBTyxFQUFFLENBQUMsTUFBTSxDQUFDLG1CQUFtQixDQUFDO1lBQ3JDLEdBQUcsRUFBRSxFQUFFO1lBQ1AsSUFBSSxFQUFFLE1BQU0sQ0FBQyxrQkFBa0I7WUFDL0IsTUFBTSxFQUFFLElBQUksQ0FBQyxVQUFVLENBQUMsTUFBTTtTQUNqQyxFQUFFO1lBQ0Msb0RBQW9EO1lBQ3BELE9BQU8sRUFBRSxDQUFDLEVBQUUsSUFBSSxFQUFFLE1BQU0sQ0FBQyxXQUFXLENBQUEsR0FBRyxJQUFJLENBQUMsSUFBSSxJQUFJLE1BQU0sRUFBRSxFQUFFLENBQUM7U0FDbEUsQ0FBQyxDQUFDO0lBQ1AsQ0FBQyxDQUFDLENBQUM7SUFFSCxPQUFPLElBQUksR0FBRyxDQUFDLEdBQUcsQ0FBQyxxQkFBcUIsQ0FBQyxJQUFJLENBQUMsSUFBSSxFQUFFO1FBQ2hELE1BQU0sRUFBRSxJQUFJLENBQUMsTUFBTTtRQUNuQixjQUFjLEVBQUUsSUFBSSxDQUFDLEdBQUc7UUFDeEIscUJBQXFCLEVBQUUsT0FBTyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUM7S0FDbEQsQ0FBQyxDQUFDO0FBQ1AsQ0FBQyIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCAqIGFzIGF3cyBmcm9tIFwiQHB1bHVtaS9hd3NcIjtcbmltcG9ydCAqIGFzIHB1bHVtaSBmcm9tIFwiQHB1bHVtaS9wdWx1bWlcIjtcblxuLyoqXG4gKiBDcmVhdGVzIGFuIEFDTSBjZXJ0aWZpY2F0ZSAoRUNEU0EgUC0zODQpIGFuZCB2YWxpZGF0ZXMgaXQgdmlhIEROUyByZWNvcmRzIGluIHRoZSBnaXZlbiBob3N0ZWQgem9uZS5cbiAqXG4gKiBBIHdpbGRjYXJkIGRvbWFpbiBhbmQgaXRzIGJhc2UgZG9tYWluIChgKi5leGFtcGxlLmNvbWAgYW5kIGBleGFtcGxlLmNvbWApIHNoYXJlIHRoZSBzYW1lIHZhbGlkYXRpb24gcmVjb3JkLlxuICogTGlzdGluZyBib3RoIGNyZWF0ZXMgdHdvIHJlY29yZCByZXNvdXJjZXMgZm9yIHRoZSBzYW1lIEROUyByZWNvcmQ7IHJlbW92aW5nIG9uZSBvZiB0aGVtIGxhdGVyIGRlbGV0ZXMgdGhlIHJlY29yZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUNlcnRpZmljYXRlKGFyZ3M6IENyZWF0ZUNlcnRpZmljYXRlQXJncyk6IGF3cy5hY20uQ2VydGlmaWNhdGVWYWxpZGF0aW9uIHtcbiAgICBjb25zdCBzYW5zID0gYXJncy5zdWJqZWN0QWx0ZXJuYXRpdmVOYW1lcyA/PyBbXTtcbiAgICBjb25zdCBjZXJ0ID0gbmV3IGF3cy5hY20uQ2VydGlmaWNhdGUoYXJncy5uYW1lLCB7XG4gICAgICAgIHJlZ2lvbjogYXJncy5yZWdpb24sXG4gICAgICAgIGRvbWFpbk5hbWU6IGFyZ3MuZG9tYWluLFxuICAgICAgICBzdWJqZWN0QWx0ZXJuYXRpdmVOYW1lczogc2FucyxcbiAgICAgICAgdmFsaWRhdGlvbk1ldGhvZDogXCJETlNcIixcbiAgICAgICAga2V5QWxnb3JpdGhtOiBcIkVDX3NlY3AzODRyMVwiLFxuICAgIH0pO1xuXG4gICAgLy8gVGhlIG9yZGVyIG9mIGRvbWFpblZhbGlkYXRpb25PcHRpb25zIGlzIG5vdCBndWFyYW50ZWVkLCBzbyBlYWNoIGRvbWFpbiBsb29rcyB1cCBpdHMgb3duIG9wdGlvbi5cbiAgICBjb25zdCByZWNvcmRzID0gW2FyZ3MuZG9tYWluLCAuLi5zYW5zXS5tYXAoKGRvbWFpbiwgaSkgPT4ge1xuICAgICAgICBjb25zdCBvcHRpb24gPSBwdWx1bWkuYWxsKFtjZXJ0LmRvbWFpblZhbGlkYXRpb25PcHRpb25zLCBkb21haW5dKS5hcHBseSgoW29wdGlvbnMsIGRdKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBtYXRjaCA9IG9wdGlvbnMuZmluZChvID0+IG8uZG9tYWluTmFtZSA9PT0gZCk7XG4gICAgICAgICAgICBpZiAoIW1hdGNoKSB7XG4gICAgICAgICAgICAgICAgdGhyb3cgbmV3IEVycm9yKGBObyBETlMgdmFsaWRhdGlvbiBvcHRpb24gZm9yICR7ZH1gKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJldHVybiBtYXRjaDtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIG5ldyBhd3Mucm91dGU1My5SZWNvcmQoYCR7YXJncy5uYW1lfS12YWxpZGF0aW9uLSR7aX1gLCB7XG4gICAgICAgICAgICAvLyBBQ00gdXNlcyB0aGUgc2FtZSB2YWxpZGF0aW9uIHJlY29yZCBmb3IgYSBkb21haW4gYWNyb3NzIGNlcnRpZmljYXRlcyBvZiBhbiBhY2NvdW50LCBzbyBpdCBtYXkgYWxyZWFkeSBleGlzdC5cbiAgICAgICAgICAgIGFsbG93T3ZlcndyaXRlOiB0cnVlLFxuICAgICAgICAgICAgbmFtZTogb3B0aW9uLnJlc291cmNlUmVjb3JkTmFtZSxcbiAgICAgICAgICAgIHJlY29yZHM6IFtvcHRpb24ucmVzb3VyY2VSZWNvcmRWYWx1ZV0sXG4gICAgICAgICAgICB0dGw6IDYwLFxuICAgICAgICAgICAgdHlwZTogb3B0aW9uLnJlc291cmNlUmVjb3JkVHlwZSxcbiAgICAgICAgICAgIHpvbmVJZDogYXJncy5ob3N0ZWRab25lLnpvbmVJZCxcbiAgICAgICAgfSwge1xuICAgICAgICAgICAgLy8gdXAgdG8gMy4zLjIgcmVjb3JkcyB3ZXJlIG5hbWVkIGFmdGVyIHRoZWlyIGRvbWFpblxuICAgICAgICAgICAgYWxpYXNlczogW3sgbmFtZTogcHVsdW1pLmludGVycG9sYXRlYCR7YXJncy5uYW1lfS0ke2RvbWFpbn1gIH1dLFxuICAgICAgICB9KTtcbiAgICB9KTtcblxuICAgIHJldHVybiBuZXcgYXdzLmFjbS5DZXJ0aWZpY2F0ZVZhbGlkYXRpb24oYXJncy5uYW1lLCB7XG4gICAgICAgIHJlZ2lvbjogYXJncy5yZWdpb24sXG4gICAgICAgIGNlcnRpZmljYXRlQXJuOiBjZXJ0LmFybixcbiAgICAgICAgdmFsaWRhdGlvblJlY29yZEZxZG5zOiByZWNvcmRzLm1hcChyID0+IHIuZnFkbiksXG4gICAgfSk7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ3JlYXRlQ2VydGlmaWNhdGVBcmdzIHtcbiAgICBuYW1lOiBzdHJpbmc7XG4gICAgZG9tYWluOiBwdWx1bWkuSW5wdXQ8c3RyaW5nPjtcbiAgICBob3N0ZWRab25lOiBhd3Mucm91dGU1My5ab25lO1xuICAgIHN1YmplY3RBbHRlcm5hdGl2ZU5hbWVzPzogcHVsdW1pLklucHV0PHN0cmluZz5bXTtcbiAgICByZWdpb246IHN0cmluZztcbn1cbiJdfQ==